<?php

namespace App\Services\Master;

use App\Models\GelombangPpdb;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class GelombangPpdbService
{
    /**
     * Get paginated gelombang ppdb data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return GelombangPpdb::query()
            ->with('tahunAjaran')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new gelombang ppdb.
     */
    public function create(array $payload): GelombangPpdb
    {
        return GelombangPpdb::create($payload)->load('tahunAjaran');
    }

    /**
     * Update gelombang ppdb.
     */
    public function update(GelombangPpdb $gelombangPpdb, array $payload): GelombangPpdb
    {
        $gelombangPpdb->update($payload);

        return $gelombangPpdb->refresh()->load('tahunAjaran');
    }

    /**
     * Delete gelombang ppdb.
     */
    public function delete(GelombangPpdb $gelombangPpdb): void
    {
        $gelombangPpdb->delete();
    }
}
