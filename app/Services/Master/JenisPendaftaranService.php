<?php

namespace App\Services\Master;

use App\Models\JenisPendaftaran;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class JenisPendaftaranService
{
    /**
     * Get paginated jenis pendaftaran data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return JenisPendaftaran::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new jenis pendaftaran.
     */
    public function create(array $payload): JenisPendaftaran
    {
        return JenisPendaftaran::create($payload);
    }

    /**
     * Update jenis pendaftaran.
     */
    public function update(JenisPendaftaran $jenisPendaftaran, array $payload): JenisPendaftaran
    {
        $jenisPendaftaran->update($payload);

        return $jenisPendaftaran->refresh();
    }

    /**
     * Delete jenis pendaftaran.
     */
    public function delete(JenisPendaftaran $jenisPendaftaran): void
    {
        $jenisPendaftaran->delete();
    }
}
