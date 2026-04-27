<?php

namespace App\Services\Master;

use App\Models\Permission;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class PermissionService
{
    /**
     * Get paginated permission data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Permission::query()
            ->orderBy('name')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new permission.
     */
    public function create(array $payload): Permission
    {
        return Permission::create($this->preparePayload($payload));
    }

    /**
     * Update permission.
     */
    public function update(Permission $permission, array $payload): Permission
    {
        $permission->update($this->preparePayload($payload));

        return $permission->refresh();
    }

    /**
     * Delete permission.
     */
    public function delete(Permission $permission): void
    {
        $permission->roles()->detach();
        $permission->delete();
    }

    /**
     * Normalize permission payload before persistence.
     */
    private function preparePayload(array $payload): array
    {
        $name = trim((string) ($payload['name'] ?? ''));
        $slug = trim((string) ($payload['slug'] ?? ''));

        $payload['name'] = $name;
        $payload['slug'] = $slug !== '' ? Str::slug($slug) : Str::slug($name);

        return $payload;
    }
}
