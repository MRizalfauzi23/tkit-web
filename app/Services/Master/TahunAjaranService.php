<?php

namespace App\Services\Master;

use App\Models\TahunAjaran;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class TahunAjaranService
{
    /**
     * Get paginated tahun ajaran data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return TahunAjaran::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new tahun ajaran.
     */
    public function create(array $payload): TahunAjaran
    {
        return TahunAjaran::create($payload);
    }

    /**
     * Update tahun ajaran.
     */
    public function update(TahunAjaran $tahunAjaran, array $payload): TahunAjaran
    {
        $tahunAjaran->update($payload);

        return $tahunAjaran->refresh();
    }

    /**
     * Delete tahun ajaran.
     */
    public function delete(TahunAjaran $tahunAjaran): void
    {
        $tahunAjaran->delete();
    }

    /**
     * Import data tahun ajaran dari baris template.
     *
     * @param array<int, array<string, mixed>> $rows
     * @return array<string, int>
     */
    public function import(array $rows): array
    {
        return DB::transaction(function () use ($rows): array {
            $created = 0;
            $updated = 0;
            $activeKode = null;

            foreach ($rows as $row) {
                $kode = trim((string) ($row['kode'] ?? ''));
                $nama = trim((string) ($row['nama'] ?? ''));
                $mulai = (string) ($row['mulai'] ?? '');
                $akhir = (string) ($row['akhir'] ?? '');
                $statusText = mb_strtolower(trim((string) ($row['status'] ?? '')));
                $isActive = $statusText === 'aktif';
                $existing = TahunAjaran::query()->where('kode', $kode)->first();
                $exists = $existing !== null;
                $payload = [
                    'nama' => $nama,
                    'tanggal_mulai' => $mulai,
                    'tanggal_selesai' => $akhir,
                    'is_active' => false,
                ];

                if ($existing) {
                    $existing->fill($payload);

                    // Bersihkan jejak import lama agar tidak tampil di UI.
                    if ($existing->keterangan !== null && str_starts_with($existing->keterangan, 'import_ref:')) {
                        $existing->keterangan = null;
                    }

                    $existing->save();
                } else {
                    TahunAjaran::query()->create([
                        'kode' => $kode,
                        ...$payload,
                        'keterangan' => null,
                    ]);
                }

                if ($exists) {
                    $updated++;
                } else {
                    $created++;
                }

                if ($isActive) {
                    $activeKode = $kode;
                }
            }

            if ($activeKode !== null) {
                TahunAjaran::query()->update(['is_active' => false]);
                TahunAjaran::query()->where('kode', $activeKode)->update(['is_active' => true]);
            }

            return [
                'created' => $created,
                'updated' => $updated,
                'total' => count($rows),
            ];
        });
    }
}
