<?php

namespace App\Services\Eraport;

use App\Models\EraportSkalaCapaian;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class EraportSkalaCapaianService
{
    /**
     * Get paginated skala capaian data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return EraportSkalaCapaian::query()
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new skala capaian.
     */
    public function create(array $payload): EraportSkalaCapaian
    {
        return EraportSkalaCapaian::create($payload);
    }

    /**
     * Update skala capaian.
     */
    public function update(EraportSkalaCapaian $skalaCapaian, array $payload): EraportSkalaCapaian
    {
        $skalaCapaian->update($payload);

        return $skalaCapaian->refresh();
    }

    /**
     * Delete skala capaian.
     */
    public function delete(EraportSkalaCapaian $skalaCapaian): void
    {
        $skalaCapaian->delete();
    }
}

