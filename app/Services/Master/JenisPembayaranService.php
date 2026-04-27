<?php

namespace App\Services\Master;

use App\Models\JenisPembayaran;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class JenisPembayaranService
{
    /**
     * Get paginated jenis pembayaran data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return JenisPembayaran::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new jenis pembayaran.
     */
    public function create(array $payload): JenisPembayaran
    {
        return JenisPembayaran::create($payload);
    }

    /**
     * Update jenis pembayaran.
     */
    public function update(JenisPembayaran $jenisPembayaran, array $payload): JenisPembayaran
    {
        $jenisPembayaran->update($payload);

        return $jenisPembayaran->refresh();
    }

    /**
     * Delete jenis pembayaran.
     */
    public function delete(JenisPembayaran $jenisPembayaran): void
    {
        $jenisPembayaran->delete();
    }
}
