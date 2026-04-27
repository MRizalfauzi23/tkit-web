<?php

namespace App\Services\Angket;

use App\Models\AngketForm;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AngketFormService
{
    /**
     * Get paginated angket form data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return AngketForm::query()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new angket form.
     */
    public function create(array $payload): AngketForm
    {
        return AngketForm::create($payload);
    }

    /**
     * Update angket form.
     */
    public function update(AngketForm $angketForm, array $payload): AngketForm
    {
        $angketForm->update($payload);

        return $angketForm->refresh();
    }

    /**
     * Delete angket form.
     */
    public function delete(AngketForm $angketForm): void
    {
        $angketForm->delete();
    }
}
