<?php

namespace App\Http\Middleware;

use App\Models\Permission;
use App\Services\SystemSettingService;
use Illuminate\Support\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $systemSettingService = app(SystemSettingService::class);
        $schoolProfile = $systemSettingService->getSchoolProfileSettings();
        $fcmClient = $systemSettingService->getFcmSettingsForClient();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'schoolProfile' => [
                'app_name' => $schoolProfile['app_name'] ?? config('app.name'),
                'school_logo_url' => $schoolProfile['school_logo_url'] ?? null,
            ],
            'auth' => [
                'user' => $user,
            ],
            'fcm' => $fcmClient,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'currentTeam' => fn () => $user?->currentTeam ? $user->toUserTeam($user->currentTeam) : null,
            'teams' => fn () => $user?->toUserTeams(includeCurrent: true) ?? [],
            'navigation' => fn () => $this->resolveNavigation($request),
        ];
    }

    /**
     * Resolve menu visibility and sidebar tree from role-permission settings.
     *
     * @return array{
     *     teamSlug: string|null,
     *     role: string|null,
     *     visibleMenuKeys: array<int, string>,
     *     menuTree: array<int, array{
     *         header: string,
     *         menus: array<int, array{
     *             menu: string,
     *             groups: array<int, array{
     *                 submenu: string|null,
     *                 pages: array<int, array{
     *                     title: string,
     *                     slug: string,
     *                     url: string,
     *                     icon: string|null,
     *                     newtab: bool
     *                 }>
     *             }>
     *         }>
     *     }>
     * }
     */
    protected function resolveNavigation(Request $request): array
    {
        $user = $request->user();
        $team = $user?->currentTeam;
        $teamSlug = $team?->slug;
        $isFullAccess = $user?->isSuperAdmin()
            || (isset($user->role) && (string) $user->role === 'admin')
            || $user?->hasRole('admin');

        $permissions = $this->resolveSidebarPermissions($user, $isFullAccess);
        if ($permissions->isEmpty() && $user !== null && (string) ($user->role ?? '') !== 'pendaftar') {
            $permissions = Permission::query()
                ->where('status', true)
                ->where('sidebar', true)
                ->whereNotNull('page_name')
                ->where('page_name', '!=', '')
                ->whereNotNull('url')
                ->where('url', '!=', '')
                ->where('url', '!=', '-')
                ->where(function ($query): void {
                    $query->whereNull('slug')
                        ->orWhere('slug', 'not like', '%.manage');
                })
                ->orderBy('header_order')
                ->orderByRaw('COALESCE(header, \'\')')
                ->orderBy('menu_order')
                ->orderByRaw('COALESCE(menu, \'\')')
                ->orderBy('submenu_order')
                ->orderByRaw('COALESCE(submenu, \'\')')
                ->orderByRaw('COALESCE(page_name, name)')
                ->orderBy('id')
                ->get();
        }
        $visibleMenuKeys = $isFullAccess
            ? ['*']
            : $permissions
                ->pluck('slug')
                ->filter(fn ($slug) => is_string($slug) && $slug !== '')
                ->unique()
                ->values()
                ->all();

        if ($permissions->isNotEmpty() && !in_array('dashboard', $visibleMenuKeys, true)) {
            $visibleMenuKeys[] = 'dashboard';
        }

        return [
            'teamSlug' => $teamSlug,
            'role' => (string) ($user?->role ?? ''),
            'visibleMenuKeys' => array_values(array_unique(array_filter(
                $visibleMenuKeys,
                fn ($key) => is_string($key) && $key !== '',
            ))),
            'menuTree' => $this->buildMenuTree($permissions),
        ];
    }

    /**
     * @return Collection<int, Permission>
     */
    protected function resolveSidebarPermissions($user, bool $isFullAccess): Collection
    {
        if ($isFullAccess) {
            return Permission::query()
                ->where('status', true)
                ->where('sidebar', true)
                ->where(function ($query): void {
                    $query->whereNull('slug')
                        ->orWhere('slug', 'not like', '%.manage');
                })
                ->whereNotNull('page_name')
                ->where('page_name', '!=', '')
                ->whereNotNull('url')
                ->where('url', '!=', '')
                ->where('url', '!=', '-')
                ->orderBy('header_order')
                ->orderByRaw('COALESCE(header, \'\')')
                ->orderBy('menu_order')
                ->orderByRaw('COALESCE(menu, \'\')')
                ->orderBy('submenu_order')
                ->orderByRaw('COALESCE(submenu, \'\')')
                ->orderByRaw('COALESCE(page_name, name)')
                ->orderBy('id')
                ->get();
        }

        $rolePermissions = $user?->roles()
            ->with(['permissions' => function ($query): void {
                $query->where('status', true);
            }])
            ->get()
            ->flatMap(fn ($role) => $role->permissions)
            ->unique('id')
            ->values() ?? collect();

        if ($rolePermissions->isEmpty()) {
            return collect();
        }

        $allSlugs = $rolePermissions
            ->pluck('slug')
            ->filter(fn ($slug) => is_string($slug) && $slug !== '')
            ->values();

        $baseMenuSlugsFromActions = $allSlugs
            ->map(function (string $slug): ?string {
                if (Str::endsWith($slug, '.manage')) {
                    return Str::beforeLast($slug, '.manage');
                }

                if (Str::endsWith($slug, '.validate') || Str::endsWith($slug, '.publish')) {
                    $prefix = Str::beforeLast($slug, '.');
                    if (Str::contains($prefix, '.raport')) {
                        return 'master.eraport.raports';
                    }

                    return $prefix;
                }

                return null;
            })
            ->filter()
            ->unique()
            ->values();

        $resolvedMenuSlugs = $allSlugs
            ->merge($baseMenuSlugsFromActions)
            ->filter(fn (string $slug) => !Str::endsWith($slug, '.manage') && !Str::endsWith($slug, '.validate') && !Str::endsWith($slug, '.publish'))
            ->unique()
            ->values();

        return Permission::query()
            ->where('status', true)
            ->where('sidebar', true)
            ->whereIn('slug', $resolvedMenuSlugs->all())
            ->whereNotNull('page_name')
            ->where('page_name', '!=', '')
            ->whereNotNull('url')
            ->where('url', '!=', '')
            ->where('url', '!=', '-')
            ->orderBy('header_order')
            ->orderByRaw('COALESCE(header, \'\')')
            ->orderBy('menu_order')
            ->orderByRaw('COALESCE(menu, \'\')')
            ->orderBy('submenu_order')
            ->orderByRaw('COALESCE(submenu, \'\')')
            ->orderByRaw('COALESCE(page_name, name)')
            ->orderBy('id')
            ->get();
    }

    /**
     * @param  Collection<int, Permission>  $permissions
     * @return array<int, array{
     *     header: string,
     *     menus: array<int, array{
     *         menu: string,
     *         groups: array<int, array{
     *             submenu: string|null,
     *             pages: array<int, array{title: string, slug: string, url: string, icon: string|null, newtab: bool}>
     *         }>
     *     }>
     * }>
     */
    protected function buildMenuTree(Collection $permissions): array
    {
        // Apply order_after chain first so header/menu/submenu order follows manual relation.
        $orderedPermissions = $this->orderPagesByAfter($permissions->values());

        $tree = $orderedPermissions
            ->groupBy(fn (Permission $permission) => (string) ($permission->header ?: 'Lainnya'))
            ->map(function (Collection $headerItems, string $header): array {
                $menus = $headerItems
                    ->groupBy(fn (Permission $permission) => (string) ($permission->menu ?: 'Menu'))
                    ->map(function (Collection $menuItems, string $menu): array {
                        $groups = $menuItems
                            ->groupBy(fn (Permission $permission) => $permission->submenu ?: '__root__')
                            ->map(function (Collection $submenuItems, string $submenuKey): array {
                                $pages = $submenuItems
                                    ->values();

                                $orderedPages = $this->orderPagesByAfter($pages)
                                    ->map(function (Permission $permission): array {
                                        $resolvedUrl = trim((string) ($permission->url ?? ''));

                                        if ($resolvedUrl === '') {
                                            $resolvedUrl = '/'.str_replace('.', '/', (string) $permission->slug);
                                        }

                                        return [
                                            'title' => Str::title((string) ($permission->page_name ?: $permission->name)),
                                            'slug' => (string) $permission->slug,
                                            'url' => $resolvedUrl,
                                            'icon' => $permission->icon ? (string) $permission->icon : null,
                                            'newtab' => (bool) $permission->newtab,
                                        ];
                                    })
                                    ->values()
                                    ->all();

                                return [
                                    'submenu' => $submenuKey === '__root__' ? null : $submenuKey,
                                    'pages' => $orderedPages,
                                ];
                            })
                            ->values()
                            ->all();

                        return [
                            'menu' => $menu,
                            'groups' => $groups,
                        ];
                    })
                    ->values()
                    ->all();

                return [
                    'header' => $header,
                    'menus' => $menus,
                ];
            })
            ->values()
            ->all();

        return $tree;
    }

    /**
     * @param  Collection<int, Permission>  $pages
     * @return Collection<int, Permission>
     */
    protected function orderPagesByAfter(Collection $pages): Collection
    {
        if ($pages->count() <= 1) {
            return $pages;
        }

        $byId = $pages->keyBy('id');
        $childrenByAfter = [];

        foreach ($pages as $page) {
            $afterId = (int) ($page->order_after_id ?? 0);
            if ($afterId > 0 && $byId->has($afterId)) {
                $childrenByAfter[$afterId] = $childrenByAfter[$afterId] ?? [];
                $childrenByAfter[$afterId][] = $page;
            }
        }

        $visited = [];
        $ordered = collect();

        $visit = function (Permission $node) use (&$visit, &$visited, &$ordered, $childrenByAfter): void {
            $nodeId = (int) $node->id;
            if (isset($visited[$nodeId])) {
                return;
            }

            $visited[$nodeId] = true;
            $ordered->push($node);

            foreach ($childrenByAfter[$nodeId] ?? [] as $child) {
                $visit($child);
            }
        };

        foreach ($pages as $page) {
            $afterId = (int) ($page->order_after_id ?? 0);
            if ($afterId <= 0 || !$byId->has($afterId)) {
                $visit($page);
            }
        }

        foreach ($pages as $page) {
            $visit($page);
        }

        return $ordered->values();
    }
}
