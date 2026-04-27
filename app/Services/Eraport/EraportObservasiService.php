<?php

namespace App\Services\Eraport;

use App\Models\EraportObservasi;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class EraportObservasiService
{
    /**
     * Get paginated observasi data.
     */
    public function paginate(int $perPage = 10, array $filters = []): LengthAwarePaginator
    {
        return EraportObservasi::query()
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
            ->orderByDesc('tanggal_observasi')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create observasi.
     */
    public function create(array $payload): EraportObservasi
    {
        return EraportObservasi::create($payload)->load([
            'pendaftar:id,nama_lengkap,nomor_pendaftaran',
            'indikator:id,eraport_aspek_id,kode,indikator',
            'indikator.aspek:id,kode,nama',
            'guru:id,name,email',
        ]);
    }

    /**
     * Update observasi.
     */
    public function update(EraportObservasi $observasi, array $payload): EraportObservasi
    {
        $observasi->update($payload);

        return $observasi->refresh()->load([
            'pendaftar:id,nama_lengkap,nomor_pendaftaran',
            'indikator:id,eraport_aspek_id,kode,indikator',
            'indikator.aspek:id,kode,nama',
            'guru:id,name,email',
        ]);
    }

    /**
     * Delete observasi.
     */
    public function delete(EraportObservasi $observasi): void
    {
        $observasi->delete();
    }
}

