<?php

namespace App\Services\Eraport;

use App\Models\EraportAspek;
use App\Models\EraportIndikator;
use Database\Seeders\EraportMasterSeeder;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class EraportIndikatorService
{
    /**
     * Get paginated indikator data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return EraportIndikator::query()
            ->with('aspek')
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new indikator.
     */
    public function create(array $payload): EraportIndikator
    {
        return EraportIndikator::create($payload)->load('aspek');
    }

    /**
     * Update indikator.
     */
    public function update(EraportIndikator $indikator, array $payload): EraportIndikator
    {
        $indikator->update($payload);

        return $indikator->refresh()->load('aspek');
    }

    /**
     * Delete indikator.
     */
    public function delete(EraportIndikator $indikator): void
    {
        $indikator->delete();
    }

    /**
     * Sync default indikator data for selected kelompok.
     *
     * @return array{affected: int, deleted: int, kelompok: array<int, string>, mode: string}
     */
    public function syncDefault(string $kelompok = 'all', string $mode = 'upsert'): array
    {
        $kelompoks = $kelompok === 'all' ? ['tk_a', 'tk_b'] : [$kelompok];

        $defaultIndikators = collect(EraportMasterSeeder::defaultIndikators())
            ->filter(fn (array $item): bool => in_array($item['kelompok'], $kelompoks, true))
            ->values();

        if ($defaultIndikators->isEmpty()) {
            return [
                'affected' => 0,
                'deleted' => 0,
                'kelompok' => $kelompoks,
                'mode' => $mode,
            ];
        }

        $affected = 0;
        $deleted = 0;

        DB::transaction(function () use ($defaultIndikators, $mode, &$affected, &$deleted): void {
            foreach (EraportMasterSeeder::defaultAspeks() as $aspek) {
                EraportAspek::query()->updateOrCreate(
                    ['kode' => $aspek['kode']],
                    [
                        'nama' => $aspek['nama'],
                        'urutan' => $aspek['urutan'],
                        'is_active' => true,
                    ],
                );
            }

            $aspekIdByKode = EraportAspek::query()->pluck('id', 'kode');
            $defaultCodes = $defaultIndikators->pluck('kode')->values()->all();

            if ($mode === 'reset-default') {
                $deleted = EraportIndikator::query()
                    ->whereIn('kode', $defaultCodes)
                    ->delete();
            }

            foreach ($defaultIndikators as $indikator) {
                $aspekId = $aspekIdByKode[$indikator['aspek_kode']] ?? null;

                if ($aspekId === null) {
                    continue;
                }

                EraportIndikator::query()->updateOrCreate(
                    ['kode' => $indikator['kode']],
                    [
                        'eraport_aspek_id' => (int) $aspekId,
                        'kelompok' => $indikator['kelompok'],
                        'semester' => $indikator['semester'],
                        'urutan' => $indikator['urutan'],
                        'urutan_cetak' => $indikator['urutan_cetak'] ?? $indikator['urutan'],
                        'indikator' => $indikator['indikator'],
                        'kategori' => $indikator['kategori'] ?? null,
                        'sub_tahap' => $indikator['sub_tahap'] ?? null,
                        'is_active' => true,
                    ],
                );
                $affected++;
            }
        });

        return [
            'affected' => $affected,
            'deleted' => $deleted,
            'kelompok' => $kelompoks,
            'mode' => $mode,
        ];
    }
}
