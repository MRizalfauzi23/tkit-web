<?php

namespace App\Services\Master;

use App\Models\Surat;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class SuratService
{
    /**
     * Get paginated surat data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Surat::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new surat.
     */
    public function create(array $payload): Surat
    {
        return Surat::create($payload);
    }

    /**
     * Update surat.
     */
    public function update(Surat $surat, array $payload): Surat
    {
        $surat->update($payload);

        return $surat->refresh();
    }

    /**
     * Delete surat.
     */
    public function delete(Surat $surat): void
    {
        $surat->delete();
    }
}
