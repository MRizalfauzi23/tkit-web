<?php

namespace App\Services\Eraport;

use Illuminate\Database\Eloquent\Builder;
use App\Models\EraportActivityLog;
use App\Models\EraportRaport;
use App\Services\Notification\FcmNotificationDispatcher;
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
                ! empty($filters['semester']),
                fn ($query) => $query->where('semester', (int) $filters['semester'])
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
                            ->orWhere('status', 'like', "%{$keyword}%")
                            ->orWhere('semester', 'like', "%{$keyword}%");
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
                'draft' => ['validated'],
                'validated' => ['published', 'draft'],
                'published' => ['draft'],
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

            if ($status === 'draft') {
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

        $semester = (int) $raport->semester;
        $tahunAjaran = (string) ($raport->tahunAjaran?->nama ?? '-');

        $this->fcmNotificationDispatcher->dispatchToUsers(
            [(int) $raport->pendaftar->user_id],
            [
                'title' => 'E-Raport Sudah Dipublish',
                'body' => "E-Raport semester {$semester} tahun ajaran {$tahunAjaran} sudah tersedia.",
            ],
            [
                'category' => 'eraport_published',
                'raport_id' => (int) $raport->id,
                'url' => '/user/raport',
            ],
        );
    }
}
