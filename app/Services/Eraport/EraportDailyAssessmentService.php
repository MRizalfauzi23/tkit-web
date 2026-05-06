<?php

namespace App\Services\Eraport;

use App\Models\EraportIndikator;
use App\Models\Pendaftar;
use App\Models\EraportDailyAssessment;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class EraportDailyAssessmentService
{
    /**
     * Get paginated daily assessment data.
     */
    public function paginate(int $perPage = 10, array $filters = []): LengthAwarePaginator
    {
        return EraportDailyAssessment::query()
            ->with([
                'pendaftar:id,nama_lengkap,nomor_pendaftaran',
                'indikator:id,eraport_aspek_id,kode,indikator',
                'indikator.aspek:id,kode,nama',
                'guru:id,name,email',
            ])
            ->when(
                ! empty($filters['pendaftar_id']),
                fn ($query) => $query->where('pendaftar_id', (int) $filters['pendaftar_id'])
            )
            ->when(
                ! empty($filters['eraport_indikator_id']),
                fn ($query) => $query->where('eraport_indikator_id', (int) $filters['eraport_indikator_id'])
            )
            ->orderByDesc('tanggal_penilaian')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create daily assessment.
     */
    public function create(array $payload): EraportDailyAssessment
    {
        return EraportDailyAssessment::create($payload)->load([
            'pendaftar:id,nama_lengkap,nomor_pendaftaran',
            'indikator:id,eraport_aspek_id,kode,indikator',
            'indikator.aspek:id,kode,nama',
            'guru:id,name,email',
        ]);
    }

    /**
     * Update daily assessment.
     */
    public function update(EraportDailyAssessment $dailyAssessment, array $payload): EraportDailyAssessment
    {
        $dailyAssessment->update($payload);

        return $dailyAssessment->refresh()->load([
            'pendaftar:id,nama_lengkap,nomor_pendaftaran',
            'indikator:id,eraport_aspek_id,kode,indikator',
            'indikator.aspek:id,kode,nama',
            'guru:id,name,email',
        ]);
    }

    /**
     * Delete daily assessment.
     */
    public function delete(EraportDailyAssessment $dailyAssessment): void
    {
        $dailyAssessment->delete();
    }

    /**
     * Build matrix payload for daily assessment input.
     *
     * @return array<string, mixed>
     */
    public function matrix(array $filters): array
    {
        $tanggalPenilaian = (string) ($filters['tanggal_penilaian'] ?? now()->toDateString());
        $kelasId = isset($filters['kelas_id']) ? (int) $filters['kelas_id'] : null;
        $search = trim((string) ($filters['search'] ?? ''));
        $studentPage = max(1, (int) ($filters['student_page'] ?? 1));
        $studentPerPage = max(1, min(30, (int) ($filters['student_per_page'] ?? 12)));

        $studentsQuery = Pendaftar::query()
            ->select(['id', 'nomor_pendaftaran', 'nama_lengkap', 'kelas_id'])
            ->when($kelasId !== null && $kelasId > 0, fn ($query) => $query->where('kelas_id', $kelasId))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery
                        ->where('nama_lengkap', 'like', "%{$search}%")
                        ->orWhere('nomor_pendaftaran', 'like', "%{$search}%");
                });
            })
            ->orderBy('nama_lengkap');

        $studentsPaginator = $studentsQuery->paginate(
            $studentPerPage,
            ['*'],
            'student_page',
            $studentPage,
        );
        $students = $studentsPaginator->items();
        $studentIds = collect($students)->pluck('id')->values()->all();

        $indikators = EraportIndikator::query()
            ->with('aspek:id,kode,nama')
            ->orderBy('urutan')
            ->orderBy('urutan_cetak')
            ->orderBy('id')
            ->get(['id', 'eraport_aspek_id', 'kode', 'indikator']);

        $existing = EraportDailyAssessment::query()
            ->whereDate('tanggal_penilaian', $tanggalPenilaian)
            ->when($studentIds !== [], fn ($query) => $query->whereIn('pendaftar_id', $studentIds))
            ->get(['id', 'pendaftar_id', 'eraport_indikator_id', 'nilai', 'catatan']);

        $values = [];
        foreach ($existing as $item) {
            $indikatorId = (int) $item->eraport_indikator_id;
            $studentId = (int) $item->pendaftar_id;
            $values[$indikatorId] ??= [];
            $values[$indikatorId][$studentId] = [
                'id' => (int) $item->id,
                'nilai' => $item->nilai !== null ? (int) $item->nilai : null,
                'catatan' => $item->catatan,
            ];
        }

        return [
            'tanggal_penilaian' => $tanggalPenilaian,
            'students' => $students,
            'indikators' => $indikators,
            'values' => $values,
            'meta' => [
                'student_page' => $studentsPaginator->currentPage(),
                'student_last_page' => $studentsPaginator->lastPage(),
                'student_per_page' => $studentsPaginator->perPage(),
                'student_total' => $studentsPaginator->total(),
            ],
        ];
    }

    /**
     * Upsert matrix values for selected date.
     *
     * @param  array<int, array<string, mixed>>  $rows
     * @return array{upserted:int,deleted:int}
     */
    public function syncMatrix(string $tanggalPenilaian, array $rows, ?int $guruId): array
    {
        $upserted = 0;
        $deleted = 0;

        DB::transaction(function () use ($tanggalPenilaian, $rows, $guruId, &$upserted, &$deleted): void {
            foreach ($rows as $row) {
                $indikatorId = (int) $row['eraport_indikator_id'];
                $cells = is_array($row['cells'] ?? null) ? $row['cells'] : [];

                foreach ($cells as $cell) {
                    $pendaftarId = (int) $cell['pendaftar_id'];
                    $nilai = $cell['nilai'] ?? null;
                    $catatan = $cell['catatan'] ?? null;
                    $hapus = (bool) ($cell['hapus'] ?? false);

                    if ($hapus) {
                        $deleted += EraportDailyAssessment::query()
                            ->whereDate('tanggal_penilaian', $tanggalPenilaian)
                            ->where('pendaftar_id', $pendaftarId)
                            ->where('eraport_indikator_id', $indikatorId)
                            ->delete();
                        continue;
                    }

                    if ($nilai === null) {
                        // Nilai kosong tanpa flag hapus dianggap "tidak diubah".
                        continue;
                    }

                    EraportDailyAssessment::query()->updateOrCreate(
                        [
                            'tanggal_penilaian' => $tanggalPenilaian,
                            'pendaftar_id' => $pendaftarId,
                            'eraport_indikator_id' => $indikatorId,
                        ],
                        [
                            'guru_id' => $guruId,
                            'nilai' => (int) $nilai,
                            'catatan' => $catatan,
                        ],
                    );
                    $upserted++;
                }
            }
        });

        return [
            'upserted' => $upserted,
            'deleted' => $deleted,
        ];
    }

    /**
     * Get paginated summaries grouped by tanggal_penilaian + kelas_id for clean list view.
     *
     * Include kelas_id to make frontend navigation deterministic.
     */
    public function summaries(int $perPage = 10): LengthAwarePaginator
    {
        return EraportDailyAssessment::query()
            ->selectRaw('
                eraport_daily_assessments.tanggal_penilaian,
                pendaftar.kelas_id,
                MAX(CONCAT(kelas.kode, " - ", kelas.nama)) as kelas_names,
                GROUP_CONCAT(DISTINCT guru.name SEPARATOR ", ") as guru_names,
                COUNT(DISTINCT eraport_daily_assessments.pendaftar_id) as students_count,
                COUNT(DISTINCT eraport_daily_assessments.eraport_indikator_id) as indikators_count,
                COUNT(*) as assessments_count
            ')
            ->join('pendaftars as pendaftar', 'eraport_daily_assessments.pendaftar_id', '=', 'pendaftar.id')
            ->join('kelas', 'pendaftar.kelas_id', '=', 'kelas.id')
            ->leftJoin('users as guru', 'eraport_daily_assessments.guru_id', '=', 'guru.id')
            ->groupBy('eraport_daily_assessments.tanggal_penilaian', 'pendaftar.kelas_id')
            ->orderByDesc('eraport_daily_assessments.tanggal_penilaian')
            ->paginate($perPage);
    }
}
