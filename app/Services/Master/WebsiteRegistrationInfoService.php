<?php

namespace App\Services\Master;

use App\Models\WebsiteRegistrationInfo;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class WebsiteRegistrationInfoService
{
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return WebsiteRegistrationInfo::query()
            ->orderBy('display_order')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    public function create(array $payload): WebsiteRegistrationInfo
    {
        return WebsiteRegistrationInfo::create($payload);
    }

    public function update(WebsiteRegistrationInfo $item, array $payload): WebsiteRegistrationInfo
    {
        $item->update($payload);

        return $item->refresh();
    }

    public function delete(WebsiteRegistrationInfo $item): void
    {
        $item->delete();
    }
}

