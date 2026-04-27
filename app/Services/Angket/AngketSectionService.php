<?php

namespace App\Services\Angket;

use App\Models\AngketSection;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AngketSectionService
{
    /**
     * Get paginated angket section data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return AngketSection::query()
            ->with('form')
            ->orderBy('angket_form_id')
            ->orderBy('urutan')
            ->paginate($perPage);
    }

    /**
     * Create a new angket section.
     */
    public function create(array $payload): AngketSection
    {
        return AngketSection::create($payload)->load('form');
    }

    /**
     * Update angket section.
     */
    public function update(AngketSection $angketSection, array $payload): AngketSection
    {
        $angketSection->update($payload);

        return $angketSection->refresh()->load('form');
    }

    /**
     * Delete angket section.
     */
    public function delete(AngketSection $angketSection): void
    {
        $angketSection->delete();
    }
}
