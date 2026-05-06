<?php

namespace App\Services\Eraport;

use Illuminate\Database\Eloquent\Builder;
use App\Models\EraportDailyAssessment;
use App\Models\EraportActivityLog;
use App\Models\Pendaftar;
use App\Models\EraportRaport;
use App\Models\EraportSkalaCapaian;
use App\Services\Notification\FcmNotificationDispatcher;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EraportRaportService
{
    public function __construct(private readonly FcmNotificationDispatcher $fcmNotificationDispatcher) {}

    /**
     * Get paginated raport data.
     */
    public function paginate(int $perPage = 10, array $filters = []): LengthAwarePaginator
    {
        return EraportRaport::query()
            ->with([
                'pendaftar:id,nama_lengkap,nomor_pendaftaran',
                'tahunAjaran:id,kode,nama',
                'kelas:id,kode,nama',
            ])
            ->withCount('details')
            ->when(
                ! empty($filters['tahun_ajaran_id']),
                fn ($query) => $query->where('tahun_ajaran_id', (int) $filters['tahun_ajaran_id'])
            )
            ->when(
                ! empty($filters['kelas_id']),
                fn ($query) => $query->where('kelas_id', (int) $filters['kelas_id'])
            )
            ->when(
                ! empty($filters['status']),
                fn ($query) => $query->where('status', (string) $filters['status'])
            )
            ->when(
                ! empty($filters['search']),
                function (Builder $query) use ($filters): void {
                    $keyword = trim((string) $filters['search']);
                    if ($keyword === '') {
                        return;
                    }

                    $query->where(function (Builder $searchQuery) use ($keyword): void {
                        $searchQuery
                            ->whereHas('pendaftar', function (Builder $pendaftarQuery) use ($keyword): void {
                                $pendaftarQuery
                                    ->where('nama_lengkap', 'like', "%{$keyword}%")
                                    ->orWhere('nomor_pendaftaran', 'like', "%{$keyword}%");
                            })
                            ->orWhereHas('tahunAjaran', function (Builder $tahunAjaranQuery) use ($keyword): void {
                                $tahunAjaranQuery
                                    ->where('kode', 'like', "%{$keyword}%")
                                    ->orWhere('nama', 'like', "%{$keyword}%");
                            })
                            ->orWhereHas('kelas', function (Builder $kelasQuery) use ($keyword): void {
                                $kelasQuery
                                    ->where('kode', 'like', "%{$keyword}%")
                                    ->orWhere('nama', 'like', "%{$keyword}%");
                            })
                            ->orWhere('status', 'like', "%{$keyword}%");
                    });
                }
            )
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create raport with optional details.
     */
    public function create(array $payload): EraportRaport
    {
        return DB::transaction(function () use ($payload): EraportRaport {
            $details = $payload['details'] ?? [];
            unset($payload['details']);
            unset(
                $payload['status'],
                $payload['validated_by'],
                $payload['validated_at'],
                $payload['published_by'],
                $payload['published_at'],
            );

            $raport = EraportRaport::create($payload);

            if (is_array($details) && count($details) > 0) {
                $this->syncDetails($raport, $details);
            }

            return $this->loadDetail($raport->refresh());
        });
    }

    /**
     * Update raport with optional details.
     */
    public function update(EraportRaport $raport, array $payload): EraportRaport
    {
        return DB::transaction(function () use ($raport, $payload): EraportRaport {
            $this->assertRaportEditable($raport);

            $details = $payload['details'] ?? null;
            unset($payload['details']);
            unset(
                $payload['status'],
                $payload['validated_by'],
                $payload['validated_at'],
                $payload['published_by'],
                $payload['published_at'],
            );

            $raport->update($payload);

            if (is_array($details)) {
                $this->syncDetails($raport, $details);
            }

            return $this->loadDetail($raport->refresh());
        });
    }

    /**
     * Sync raport detail rows.
     */
    public function syncDetails(EraportRaport $raport, array $details): EraportRaport
    {
        return DB::transaction(function () use ($raport, $details): EraportRaport {
            $this->assertRaportEditable($raport);

            $indikatorIds = collect($details)
                ->pluck('eraport_indikator_id')
                ->filter()
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            $raport->details()
                ->whereNotIn('eraport_indikator_id', $indikatorIds)
                ->delete();

            foreach ($details as $index => $detail) {
                $raport->details()->updateOrCreate(
                    ['eraport_indikator_id' => (int) $detail['eraport_indikator_id']],
                    [
                        'eraport_skala_capaian_id' => $detail['eraport_skala_capaian_id'] ?? null,
                        'nilai' => $detail['nilai'] ?? null,
                        'narasi' => $detail['narasi'] ?? null,
                        'urutan' => $detail['urutan'] ?? $index + 1,
                    ],
                );
            }

            return $this->loadDetail($raport->refresh());
        });
    }

    /**
     * Sync raport details from daily assessments by period.
     *
     * Flow: daily -> monthly average -> period(3 months) average -> raport detail nilai.
     *
     * @return array{raport:EraportRaport,meta:array<string,mixed>}
     */
    public function syncFromDailyAssessments(
        EraportRaport $raport,
        string $startMonth,
        int $monthsCount = 3,
        bool $overwriteNarasi = false,
    ): array {
        $start = CarbonImmutable::createFromFormat('Y-m', $startMonth)->startOfMonth();
        $end = $start->addMonths($monthsCount)->subDay()->endOfDay();

        $rawRows = EraportDailyAssessment::query()
            ->where('pendaftar_id', $raport->pendaftar_id)
            ->whereBetween('tanggal_penilaian', [$start->toDateString(), $end->toDateString()])
            ->get(['eraport_indikator_id', 'tanggal_penilaian', 'nilai']);

        $monthlyBuckets = [];
        foreach ($rawRows as $row) {
            $indikatorId = (int) $row->eraport_indikator_id;
            $monthKey = CarbonImmutable::parse((string) $row->tanggal_penilaian)->format('Y-m');
            $monthlyBuckets[$indikatorId] ??= [];
            $monthlyBuckets[$indikatorId][$monthKey] ??= [];
            $monthlyBuckets[$indikatorId][$monthKey][] = (int) $row->nilai;
        }

        $periodAverages = [];
        foreach ($monthlyBuckets as $indikatorId => $months) {
            $monthlyAverages = [];
            foreach ($months as $month => $scores) {
                if ($scores === []) {
                    continue;
                }
                $monthlyAverages[$month] = array_sum($scores) / count($scores);
            }

            if ($monthlyAverages === []) {
                continue;
            }

            $periodAverages[$indikatorId] = array_sum($monthlyAverages) / count($monthlyAverages);
        }

        $skalaMap = EraportSkalaCapaian::query()
            ->where('is_active', true)
            ->whereNotNull('nilai')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get(['id', 'nilai'])
            ->map(fn (EraportSkalaCapaian $item): array => [
                'id' => (int) $item->id,
                'nilai' => (int) $item->nilai,
            ])
            ->values()
            ->all();

        $details = [];
        $urutan = 1;
        foreach ($periodAverages as $indikatorId => $average) {
            $roundedValue = (int) round($average);
            $matchedSkala = $this->resolveNearestSkala($roundedValue, $skalaMap);
            $details[] = [
                'eraport_indikator_id' => (int) $indikatorId,
                'eraport_skala_capaian_id' => $matchedSkala['id'] ?? null,
                'nilai' => $roundedValue,
                'narasi' => $overwriteNarasi ? null : ($raport->details()->where('eraport_indikator_id', (int) $indikatorId)->value('narasi')),
                'urutan' => $urutan++,
            ];
        }

        $updatedRaport = $details === []
            ? $this->loadDetail($raport->refresh())
            : $this->syncDetails($raport, $details);

        $updatedRaport->update([
            'sync_start_month' => $start->format('Y-m'),
            'sync_months_count' => $monthsCount,
            'sync_period_start_date' => $start->toDateString(),
            'sync_period_end_date' => $end->toDateString(),
            'synced_from_daily_at' => now(),
        ]);

        $updatedRaport = $this->loadDetail($updatedRaport->refresh());

        return [
            'raport' => $updatedRaport,
            'meta' => [
                'start_month' => $start->format('Y-m'),
                'end_month' => $end->format('Y-m'),
                'months_count' => $monthsCount,
                'period_start_date' => $start->toDateString(),
                'period_end_date' => $end->toDateString(),
                'daily_records_count' => $rawRows->count(),
                'indicators_synced' => count($details),
            ],
        ];
    }

    /**
     * Pull (generate/update) raport by classroom and period.
     *
     * @return array{updated:int,created:int,students_total:int}
     */
    public function pullByClassroom(
        int $kelasId,
        int $tahunAjaranId,
        string $startMonth,
        int $monthsCount = 3,
        bool $overwriteNarasi = false,
    ): array {
        $students = Pendaftar::query()
            ->select(['id', 'kelas_id', 'tahun_ajaran_id'])
            ->where('kelas_id', $kelasId)
            ->where('tahun_ajaran_id', $tahunAjaranId)
            ->orderBy('id')
            ->get();

        $created = 0;
        $updated = 0;

        DB::transaction(function () use ($students, $kelasId, $tahunAjaranId, $startMonth, $monthsCount, $overwriteNarasi, &$created, &$updated): void {
            foreach ($students as $student) {
                $raport = EraportRaport::query()->firstOrCreate(
                    [
                        'pendaftar_id' => (int) $student->id,
                        'tahun_ajaran_id' => $tahunAjaranId,
                        'semester' => 1,
                    ],
                    [
                        'kelas_id' => $kelasId,
                        'status' => 'draft_wali_kelas',
                    ],
                );

                if ($raport->wasRecentlyCreated) {
                    $created++;
                } else {
                    $updated++;
                }

                $this->syncFromDailyAssessments(
                    $raport,
                    $startMonth,
                    $monthsCount,
                    $overwriteNarasi,
                );

                EraportRaport::query()
                    ->whereKey($raport->id)
                    ->update([
                        'kelas_id' => $kelasId,
                        'status' => 'draft_wali_kelas',
                        'validated_by' => null,
                        'validated_at' => null,
                        'published_by' => null,
                        'published_at' => null,
                    ]);
            }
        });

        return [
            'updated' => $updated,
            'created' => $created,
            'students_total' => $students->count(),
        ];
    }

    /**
     * Submit all classroom raports for selected period.
     *
     * @return array{submitted:int}
     */
    public function submitClassroom(
        int $kelasId,
        int $tahunAjaranId,
        string $startMonth,
        int $monthsCount = 3,
    ): array {
        $submitted = EraportRaport::query()
            ->where('kelas_id', $kelasId)
            ->where('tahun_ajaran_id', $tahunAjaranId)
            ->where('sync_start_month', $startMonth)
            ->where('sync_months_count', $monthsCount)
            ->whereIn('status', ['draft', 'draft_wali_kelas'])
            ->update([
                'status' => 'submitted_wali_kelas',
                'updated_at' => now(),
            ]);

        return [
            'submitted' => $submitted,
        ];
    }

    /**
     * Update raport status with side effects.
     */
    public function updateStatus(EraportRaport $raport, string $status, ?int $actorId = null, ?string $catatan = null): EraportRaport
    {
        return DB::transaction(function () use ($raport, $status, $actorId, $catatan): EraportRaport {
            $currentStatus = (string) $raport->status;

            if ($status === $currentStatus) {
                return $this->loadDetail($raport->refresh());
            }

            $allowedTransitions = [
                'draft' => ['validated', 'draft_wali_kelas', 'submitted_wali_kelas'],
                'draft_wali_kelas' => ['submitted_wali_kelas', 'validated'],
                'submitted_wali_kelas' => ['draft_wali_kelas', 'validated'],
                'validated' => ['published', 'draft', 'draft_wali_kelas'],
                'published' => ['draft', 'draft_wali_kelas'],
            ];
            $nextStatuses = $allowedTransitions[$currentStatus] ?? [];

            if (! in_array($status, $nextStatuses, true)) {
                throw ValidationException::withMessages([
                    'status' => sprintf(
                        'Transisi status tidak valid: %s ke %s.',
                        $currentStatus,
                        $status
                    ),
                ]);
            }

            if (($status === 'validated' || $status === 'published') && $actorId === null) {
                throw ValidationException::withMessages([
                    'status' => 'Aktor perubahan status tidak valid.',
                ]);
            }

            $payload = ['status' => $status];

            if ($status === 'validated') {
                $payload['validated_by'] = $actorId;
                $payload['validated_at'] = now();
                $payload['catatan_kepala_sekolah'] = $catatan ?? $raport->catatan_kepala_sekolah;
            }

            if ($status === 'published') {
                $payload['published_by'] = $actorId;
                $payload['published_at'] = now();
            }

            if ($status === 'draft' || $status === 'draft_wali_kelas') {
                $payload['validated_by'] = null;
                $payload['validated_at'] = null;
                $payload['published_by'] = null;
                $payload['published_at'] = null;
            }

            $raport->update($payload);

            EraportActivityLog::query()->create([
                'eraport_raport_id' => $raport->id,
                'actor_id' => $actorId,
                'action' => 'status_transition',
                'from_status' => $currentStatus,
                'to_status' => $status,
                'notes' => $catatan,
                'meta' => [
                    'trigger' => 'update_status',
                ],
            ]);

            $refreshed = $this->loadDetail($raport->refresh());
            $this->dispatchRaportStatusNotification($refreshed, $status, $currentStatus);

            return $refreshed;
        });
    }

    /**
     * Delete raport.
     */
    public function delete(EraportRaport $raport): void
    {
        $raport->delete();
    }

    /**
     * Load complete raport relation.
     */
    public function loadDetail(EraportRaport $raport): EraportRaport
    {
        return $raport->load([
            'pendaftar:id,user_id,nama_lengkap,nomor_pendaftaran',
            'tahunAjaran:id,kode,nama',
            'kelas:id,kode,nama',
            'validator:id,name,email',
            'publisher:id,name,email',
            'activityLogs.actor:id,name,email',
            'details.indikator.aspek',
            'details.skalaCapaian',
        ]);
    }

    private function dispatchRaportStatusNotification(EraportRaport $raport, string $currentStatus, string $previousStatus): void
    {
        if ($currentStatus === $previousStatus || (int) ($raport->pendaftar?->user_id ?? 0) <= 0) {
            return;
        }

        if ($currentStatus !== 'published') {
            return;
        }

        $tahunAjaran = (string) ($raport->tahunAjaran?->nama ?? '-');

        $this->fcmNotificationDispatcher->dispatchToUsers(
            [(int) $raport->pendaftar->user_id],
            [
                'title' => 'E-Raport Sudah Dipublish',
                'body' => "E-Raport tahun ajaran {$tahunAjaran} sudah tersedia.",
            ],
            [
                'category' => 'eraport_published',
                'raport_id' => (int) $raport->id,
                'url' => '/user/raport',
            ],
        );
    }

    /**
     * @param  array<int,array{id:int,nilai:int}>  $skalaMap
     * @return array{id:int,nilai:int}|null
     */
    private function resolveNearestSkala(int $nilai, array $skalaMap): ?array
    {
        if ($skalaMap === []) {
            return null;
        }

        $best = null;
        $bestDistance = PHP_INT_MAX;

        foreach ($skalaMap as $item) {
            $distance = abs($item['nilai'] - $nilai);
            if ($distance < $bestDistance) {
                $bestDistance = $distance;
                $best = $item;
            }
        }

        return $best;
    }

    private function assertRaportEditable(EraportRaport $raport): void
    {
        if ((string) $raport->status === 'submitted_wali_kelas') {
            throw ValidationException::withMessages([
                'status' => 'Raport sudah disubmit wali kelas. Kembalikan ke draft untuk melakukan perubahan.',
            ]);
        }
    }
}
