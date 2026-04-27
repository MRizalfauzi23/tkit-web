<?php

namespace App\Services\Master;

use App\Models\Biaya;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class BiayaService
{
    /**
     * Get paginated biaya data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Biaya::query()
            ->with(['tahunAjaran', 'kelas', 'gelombangPpdb', 'jenisPembayaran'])
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new biaya.
     */
    public function create(array $payload): Biaya
    {
        return Biaya::create($payload)
            ->load(['tahunAjaran', 'kelas', 'gelombangPpdb', 'jenisPembayaran']);
    }

    /**
     * Update biaya.
     */
    public function update(Biaya $biaya, array $payload): Biaya
    {
        $biaya->update($payload);

        return $biaya->refresh()
            ->load(['tahunAjaran', 'kelas', 'gelombangPpdb', 'jenisPembayaran']);
    }

    /**
     * Delete biaya.
     */
    public function delete(Biaya $biaya): void
    {
        $biaya->delete();
    }
}
