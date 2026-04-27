<?php

namespace App\Services\Master;

use App\Models\Tahap;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class TahapService
{
    /**
     * Get paginated tahap data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Tahap::query()
            ->with('gelombangPpdb')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new tahap.
     */
    public function create(array $payload): Tahap
    {
        return Tahap::create($payload)->load('gelombangPpdb');
    }

    /**
     * Update tahap.
     */
    public function update(Tahap $tahap, array $payload): Tahap
    {
        $tahap->update($payload);

        return $tahap->refresh()->load('gelombangPpdb');
    }

    /**
     * Delete tahap.
     */
    public function delete(Tahap $tahap): void
    {
        $tahap->delete();
    }
}
