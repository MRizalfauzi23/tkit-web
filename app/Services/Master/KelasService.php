<?php

namespace App\Services\Master;

use App\Models\Kelas;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class KelasService
{
    /**
     * Get paginated kelas data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Kelas::query()
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new kelas.
     */
    public function create(array $payload): Kelas
    {
        return Kelas::create($payload);
    }

    /**
     * Update kelas.
     */
    public function update(Kelas $kelas, array $payload): Kelas
    {
        $kelas->update($payload);

        return $kelas->refresh();
    }

    /**
     * Delete kelas.
     */
    public function delete(Kelas $kelas): void
    {
        $kelas->delete();
    }
}
