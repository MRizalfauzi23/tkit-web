<?php

namespace App\Services\Master;

use App\Models\Role;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class RoleService
{
    /**
     * Get paginated role data.
     */
    public function paginate(int $perPage = 10): LengthAwarePaginator
    {
        return Role::query()
            ->with('permissions')
            ->orderBy('name')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new role.
     */
    public function create(array $payload): Role
    {
        $permissionIds = $payload['permission_ids'] ?? [];
        unset($payload['permission_ids']);

        $role = Role::create($this->preparePayload($payload));
        $role->permissions()->sync($permissionIds);

        return $role->load('permissions');
    }

    /**
     * Update role.
     */
    public function update(Role $role, array $payload): Role
    {
        $permissionIds = $payload['permission_ids'] ?? null;
        unset($payload['permission_ids']);

        $role->update($this->preparePayload($payload));

        if (is_array($permissionIds)) {
            $role->permissions()->sync($permissionIds);
        }

        return $role->refresh()->load('permissions');
    }

    /**
     * Delete role.
     */
    public function delete(Role $role): void
    {
        $role->permissions()->detach();
        $role->users()->detach();
        $role->delete();
    }

    /**
     * Normalize role payload before persistence.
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
