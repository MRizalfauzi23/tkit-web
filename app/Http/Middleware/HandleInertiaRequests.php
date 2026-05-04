<?php

namespace App\Http\Middleware;

use App\Services\SystemSettingService;
use Illuminate\Http\Request;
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
     * Resolve menu visibility for the current team + role.
     *
     * @return array{teamSlug: string|null, role: string|null, visibleMenuKeys: array<int, string>}
     */
    protected function resolveNavigation(Request $request): array
    {
        $user = $request->user();
        $team = $user?->currentTeam;
        $role = $team ? $user?->teamRole($team) : null;
        $roleKey = $role?->value;
        $teamSlug = $team?->slug;

        $teamRoleKeys = is_string($roleKey)
            ? data_get($team?->navigation_settings, "roles.{$roleKey}")
            : null;

        $defaultKeys = is_string($roleKey) ? config("team_navigation.defaults.{$roleKey}", []) : [];
        $teamConfigKeys = is_string($teamSlug) && is_string($roleKey)
            ? config("team_navigation.teams.{$teamSlug}.{$roleKey}")
            : null;

        $visibleMenuKeys = is_array($teamRoleKeys)
            ? $teamRoleKeys
            : (is_array($teamConfigKeys)
                ? $teamConfigKeys
                : (is_array($defaultKeys) ? $defaultKeys : []));

        return [
            'teamSlug' => $teamSlug,
            'role' => $roleKey,
            'visibleMenuKeys' => array_values(array_unique(array_filter(
                $visibleMenuKeys,
                fn ($key) => is_string($key) && $key !== '',
            ))),
        ];
    }
}
