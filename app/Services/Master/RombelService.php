<?php

namespace App\Services\Master;

use App\Models\Rombel;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class RombelService
{
    /**
     * Get paginated rombel data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Rombel::query()
            ->with('kelas:id,kode,nama')
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new rombel.
     */
    public function create(array $payload): Rombel
    {
        return Rombel::create($payload)->load('kelas:id,kode,nama');
    }

    /**
     * Update rombel.
     */
    public function update(Rombel $rombel, array $payload): Rombel
    {
        $rombel->update($payload);

        return $rombel->refresh()->load('kelas:id,kode,nama');
    }

    /**
     * Delete rombel.
     */
    public function delete(Rombel $rombel): void
    {
        $rombel->delete();
    }
}

