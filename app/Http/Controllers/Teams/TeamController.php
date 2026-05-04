<?php

namespace App\Http\Controllers\Teams;

use App\Actions\Teams\CreateTeam;
use App\Enums\TeamRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teams\DeleteTeamRequest;
use App\Http\Requests\Teams\SaveTeamRequest;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    /**
     * Display a listing of the user's teams.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('teams/index', [
            'teams' => $user->toUserTeams(includeCurrent: true),
        ]);
    }

    /**
     * Store a newly created team.
     */
    public function store(SaveTeamRequest $request, CreateTeam $createTeam): RedirectResponse
    {
        $team = $createTeam->handle($request->user(), $request->validated('name'));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Team created.')]);

        return to_route('teams.edit', ['team' => $team->slug]);
    }

    /**
     * Show the team edit page.
     */
    public function edit(Request $request, Team $team): Response
    {
        $user = $request->user();

        return Inertia::render('teams/edit', [
            'team' => [
                'id' => $team->id,
                'name' => $team->name,
                'slug' => $team->slug,
                'domain' => $team->domain,
                'isPersonal' => $team->is_personal,
            ],
            'members' => $team->members()->get()->map(fn ($member) => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'avatar' => $member->avatar ?? null,
                'role' => $member->pivot->role->value,
                'role_label' => $member->pivot->role?->label(),
            ]),
            'invitations' => $team->invitations()
                ->whereNull('accepted_at')
                ->get()
                ->map(fn ($invitation) => [
                    'code' => $invitation->code,
                    'email' => $invitation->email,
                    'role' => $invitation->role->value,
                    'role_label' => $invitation->role->label(),
                    'created_at' => $invitation->created_at->toISOString(),
                ]),
            'permissions' => $user->toTeamPermissions($team),
            'availableRoles' => TeamRole::assignable(),
            'menuCatalog' => $this->menuCatalog(),
            'teamNavigation' => $this->resolveTeamNavigation($team),
        ]);
    }

    /**
     * Update the specified team.
     */
    public function update(SaveTeamRequest $request, Team $team): RedirectResponse
    {
        Gate::authorize('update', $team);

        $team = DB::transaction(function () use ($request, $team) {
            $team = Team::whereKey($team->id)->lockForUpdate()->firstOrFail();

            $team->update([
                'name' => $request->validated('name'),
                'domain' => $this->normalizeDomain($request->validated('domain')),
            ]);

            return $team;
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Team updated.')]);

        return to_route('teams.edit', ['team' => $team->slug]);
    }

    /**
     * Update navigation settings for the specified team.
     */
    public function updateNavigation(Request $request, Team $team): RedirectResponse
    {
        Gate::authorize('update', $team);

        $validated = $request->validate([
            'roles' => ['required', 'array'],
            'roles.owner' => ['required', 'array'],
            'roles.owner.*' => ['string'],
            'roles.admin' => ['required', 'array'],
            'roles.admin.*' => ['string'],
            'roles.member' => ['required', 'array'],
            'roles.member.*' => ['string'],
        ]);

        $allowedKeys = collect($this->menuCatalog())
            ->flatMap(fn (array $group) => collect($group['items'] ?? [])->pluck('key'))
            ->filter(fn ($key) => is_string($key) && $key !== '')
            ->values()
            ->all();

        $sanitize = function (array $keys) use ($allowedKeys): array {
            if (in_array('*', $keys, true)) {
                return ['*'];
            }

            return array_values(array_unique(array_values(array_filter(
                $keys,
                fn ($key) => is_string($key) && in_array($key, $allowedKeys, true),
            ))));
        };

        $team->update([
            'navigation_settings' => [
                'roles' => [
                    TeamRole::Owner->value => $sanitize($validated['roles'][TeamRole::Owner->value] ?? []),
                    TeamRole::Admin->value => $sanitize($validated['roles'][TeamRole::Admin->value] ?? []),
                    TeamRole::Member->value => $sanitize($validated['roles'][TeamRole::Member->value] ?? []),
                ],
            ],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Team menu updated.')]);

        return to_route('teams.edit', ['team' => $team->slug]);
    }

    /**
     * Switch the user's current team.
     */
    public function switch(Request $request, Team $team): RedirectResponse
    {
        abort_unless($request->user()->belongsToTeam($team), 403);

        $request->user()->switchTeam($team);

        return back();
    }

    /**
     * Delete the specified team.
     */
    public function destroy(DeleteTeamRequest $request, Team $team): RedirectResponse
    {
        $user = $request->user();
        $fallbackTeam = $user->isCurrentTeam($team)
            ? $user->fallbackTeam($team)
            : null;

        DB::transaction(function () use ($user, $team) {
            User::where('current_team_id', $team->id)
                ->where('id', '!=', $user->id)
                ->each(fn (User $affectedUser) => $affectedUser->switchTeam($affectedUser->personalTeam()));

            $team->invitations()->delete();
            $team->memberships()->delete();
            $team->delete();
        });

        if ($fallbackTeam) {
            $user->switchTeam($fallbackTeam);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Team deleted.')]);

        return to_route('teams.index');
    }

    /**
     * Get menu catalog options that can be assigned per role.
     *
     * @return array<int, array{group: string, items: array<int, array{key: string, label: string}>}>
     */
    protected function menuCatalog(): array
    {
        return [
            [
                'group' => 'Menu Admin',
                'items' => [
                    ['key' => 'dashboard', 'label' => 'Dashboard'],
                ],
            ],
            [
                'group' => 'Master PPDB',
                'items' => [
                    ['key' => 'master.ppdb.tahun_ajaran', 'label' => 'Tahun Ajaran'],
                    ['key' => 'master.ppdb.kelas', 'label' => 'Kelas'],
                    ['key' => 'master.ppdb.rombel', 'label' => 'Rombel'],
                    ['key' => 'master.ppdb.jenis_pembayaran', 'label' => 'Jenis Pembayaran'],
                    ['key' => 'master.ppdb.jenis_pendaftaran', 'label' => 'Jenis Pendaftaran'],
                    ['key' => 'master.ppdb.gelombang_ppdb', 'label' => 'Gelombang PPDB'],
                    ['key' => 'master.ppdb.tahap', 'label' => 'Tahap'],
                    ['key' => 'master.ppdb.surat', 'label' => 'Surat'],
                    ['key' => 'master.ppdb.biaya', 'label' => 'Biaya'],
                ],
            ],
            [
                'group' => 'Master Angket',
                'items' => [
                    ['key' => 'master.angket.forms', 'label' => 'Form Angket'],
                    ['key' => 'master.angket.sections', 'label' => 'Section Angket'],
                    ['key' => 'master.angket.pertanyaans', 'label' => 'Pertanyaan Angket'],
                ],
            ],
            [
                'group' => 'Master E-Raport',
                'items' => [
                    ['key' => 'master.eraport.aspeks', 'label' => 'Aspek'],
                    ['key' => 'master.eraport.indikators', 'label' => 'Indikator'],
                    ['key' => 'master.eraport.skala_capaians', 'label' => 'Skala Capaian'],
                    ['key' => 'master.eraport.observasis', 'label' => 'Observasi'],
                    ['key' => 'master.eraport.raports', 'label' => 'Raport Semester'],
                ],
            ],
            [
                'group' => 'Master Website',
                'items' => [
                    ['key' => 'master.website.setting', 'label' => 'Setting Website'],
                    ['key' => 'master.website.informasi_pendaftaran', 'label' => 'Informasi Pendaftaran'],
                    ['key' => 'master.website.testimoni', 'label' => 'Testimoni'],
                    ['key' => 'master.website.sarana_prasarana', 'label' => 'Sarana Prasarana'],
                    ['key' => 'master.website.galeri_sekolah', 'label' => 'Galeri Sekolah'],
                ],
            ],
            [
                'group' => 'Manajemen PRS',
                'items' => [
                    ['key' => 'prs.data_prs', 'label' => 'Data PRS'],
                    ['key' => 'prs.angket.sudah_lengkap', 'label' => 'Data Angket - Sudah Lengkap'],
                    ['key' => 'prs.angket.belum_lengkap', 'label' => 'Data Angket - Belum Lengkap'],
                    ['key' => 'prs.angket.sedang_diisi', 'label' => 'Data Angket - Sedang Mengisi'],
                ],
            ],
            [
                'group' => 'Akses Admin',
                'items' => [
                    ['key' => 'access.users', 'label' => 'Users'],
                    ['key' => 'access.roles', 'label' => 'Roles'],
                    ['key' => 'access.permissions', 'label' => 'Permissions'],
                ],
            ],
            [
                'group' => 'Pengaturan',
                'items' => [
                    ['key' => 'settings.data_sekolah', 'label' => 'Data Sekolah'],
                    ['key' => 'settings.eraport', 'label' => 'Setting E-Raport'],
                    ['key' => 'settings.midtrans', 'label' => 'Setting Midtrans'],
                    ['key' => 'settings.fcm', 'label' => 'Setting FCM'],
                    ['key' => 'settings.profile', 'label' => 'Profil Admin'],
                    ['key' => 'settings.security', 'label' => 'Keamanan'],
                    ['key' => 'settings.teams', 'label' => 'Tim & Akses'],
                ],
            ],
        ];
    }

    /**
     * Resolve navigation settings shown in the team edit page.
     *
     * @return array{source: string, roles: array{owner: array<int, string>, admin: array<int, string>, member: array<int, string>}}
     */
    protected function resolveTeamNavigation(Team $team): array
    {
        $teamRoles = data_get($team->navigation_settings, 'roles');

        $source = is_array($teamRoles) ? 'team' : 'config';

        return [
            'source' => $source,
            'roles' => [
                TeamRole::Owner->value => $this->resolveRoleMenuKeys($team, TeamRole::Owner->value),
                TeamRole::Admin->value => $this->resolveRoleMenuKeys($team, TeamRole::Admin->value),
                TeamRole::Member->value => $this->resolveRoleMenuKeys($team, TeamRole::Member->value),
            ],
        ];
    }

    /**
     * Resolve visible menu keys for a role with team override fallback to config.
     *
     * @return array<int, string>
     */
    protected function resolveRoleMenuKeys(Team $team, string $role): array
    {
        $teamRoleKeys = data_get($team->navigation_settings, "roles.{$role}");

        if (is_array($teamRoleKeys)) {
            return array_values(array_unique(array_filter(
                $teamRoleKeys,
                fn ($key) => is_string($key) && $key !== '',
            )));
        }

        $teamConfigKeys = config("team_navigation.teams.{$team->slug}.{$role}");
        $defaultConfigKeys = config("team_navigation.defaults.{$role}", []);

        $keys = is_array($teamConfigKeys)
            ? $teamConfigKeys
            : (is_array($defaultConfigKeys) ? $defaultConfigKeys : []);

        return array_values(array_unique(array_filter(
            $keys,
            fn ($key) => is_string($key) && $key !== '',
        )));
    }

    protected function normalizeDomain(?string $domain): ?string
    {
        $domain = trim((string) $domain);

        return $domain !== '' ? strtolower($domain) : null;
    }
}
