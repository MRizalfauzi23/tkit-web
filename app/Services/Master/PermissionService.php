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
            ->with('orderAfterPermission:id,page_name,name,slug')
            ->orderBy('header_order')
            ->orderByRaw('COALESCE(header, \'\')')
            ->orderBy('menu_order')
            ->orderByRaw('COALESCE(menu, \'\')')
            ->orderBy('submenu_order')
            ->orderByRaw('COALESCE(submenu, \'\')')
            ->orderBy('page_order')
            ->orderByRaw('COALESCE(page_name, name)')
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * Create a new permission.
     */
    public function create(array $payload): Permission
    {
        $permission = Permission::create($this->preparePayload($payload));

        if ((int) ($permission->order_after_id ?? 0) === (int) $permission->id) {
            $permission->update(['order_after_id' => null]);
        }

        return $permission->refresh()->load('orderAfterPermission:id,page_name,name,slug');
    }

    /**
     * Update permission.
     */
    public function update(Permission $permission, array $payload): Permission
    {
        $permission->update($this->preparePayload($payload));

        if ((int) ($permission->order_after_id ?? 0) === (int) $permission->id) {
            $permission->update(['order_after_id' => null]);
        }

        return $permission->refresh()->load('orderAfterPermission:id,page_name,name,slug');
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
        $pageName = trim((string) ($payload['page_name'] ?? ''));
        $name = trim((string) ($payload['name'] ?? ''));
        $slug = trim((string) ($payload['slug'] ?? ''));
        $menu = trim((string) ($payload['menu'] ?? ''));
        $header = trim((string) ($payload['header'] ?? ''));

        $payload['header'] = $header !== '' ? $header : null;
        $payload['header_order'] = max(0, (int) ($payload['header_order'] ?? 0));
        $payload['menu'] = $menu !== '' ? $menu : null;
        $payload['menu_order'] = max(0, (int) ($payload['menu_order'] ?? 0));
        $payload['submenu'] = trim((string) ($payload['submenu'] ?? '')) ?: null;
        $payload['submenu_order'] = max(0, (int) ($payload['submenu_order'] ?? 0));
        $payload['page_name'] = $pageName !== '' ? $pageName : $name;
        $payload['page_order'] = max(0, (int) ($payload['page_order'] ?? 0));
        $payload['icon'] = trim((string) ($payload['icon'] ?? '')) ?: null;
        $payload['url'] = trim((string) ($payload['url'] ?? '')) ?: null;
        $payload['order_after_id'] = is_numeric($payload['order_after_id'] ?? null)
            ? (int) $payload['order_after_id']
            : null;
        $autoNameParts = array_filter([
            $payload['header'] ?? null,
            $payload['menu'] ?? null,
            $payload['submenu'] ?? null,
            $payload['page_name'] ?? null,
        ], fn ($part) => is_string($part) && trim($part) !== '');

        $payload['name'] = $name !== ''
            ? $name
            : (implode(' / ', $autoNameParts) ?: (string) ($payload['page_name'] ?? ''));
        $payload['slug'] = $slug !== '' ? Str::lower($slug) : Str::slug((string) ($payload['page_name'] ?? $name));
        $payload['max'] = max(0, (int) ($payload['max'] ?? 1));
        $payload['newtab'] = (bool) ($payload['newtab'] ?? false);
        $payload['sidebar'] = (bool) ($payload['sidebar'] ?? true);
        $payload['status'] = (bool) ($payload['status'] ?? true);

        return $payload;
    }
}
