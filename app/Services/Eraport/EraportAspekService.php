<?php

namespace App\Services\Eraport;

use App\Models\EraportAspek;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class EraportAspekService
{
    /**
     * Get paginated aspek data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return EraportAspek::query()
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new aspek.
     */
    public function create(array $payload): EraportAspek
    {
        return EraportAspek::create($payload);
    }

    /**
     * Update aspek.
     */
    public function update(EraportAspek $aspek, array $payload): EraportAspek
    {
        $aspek->update($payload);

        return $aspek->refresh();
    }

    /**
     * Delete aspek.
     */
    public function delete(EraportAspek $aspek): void
    {
        $aspek->delete();
    }
}

