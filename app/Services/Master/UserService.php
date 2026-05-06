<?php

namespace App\Services\Master;

use App\Enums\TeamRole;
use App\Models\Role;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class UserService
{
    public function paginate(int $perPage = 10, ?User $actor = null): LengthAwarePaginator
    {
        $query = User::query()
            ->with(['teams:id,name,slug', 'roles:id,name,slug'])
            ->orderByDesc('id');

        $currentTeamId = (int) ($actor?->current_team_id ?? 0);

        if ($currentTeamId > 0) {
            $query->whereHas('teams', fn ($teamQuery) => $teamQuery->where('teams.id', $currentTeamId));
        }

        return $query->paginate($perPage);
    }

    public function create(array $payload, ?User $actor = null): User
    {
        $teamIds = $this->resolveTeamIdsForCreate($payload, $actor);
        $roleIds = $this->normalizeRoleIds($payload['role_ids'] ?? []);
        unset($payload['team_ids']);
        unset($payload['role_ids']);

        return DB::transaction(function () use ($payload, $teamIds, $roleIds): User {
            $user = User::create($payload);
            $this->syncRoles($user, $roleIds);
            $this->syncTeams($user, $teamIds);

            return $user->refresh()->load(['teams:id,name,slug', 'roles:id,name,slug']);
        });
    }

    public function update(User $user, array $payload, ?User $actor = null): User
    {
        $teamIds = $this->resolveTeamIdsForUpdate($payload, $actor);
        $roleIds = array_key_exists('role_ids', $payload)
            ? $this->normalizeRoleIds($payload['role_ids'] ?? [])
            : null;
        unset($payload['team_ids']);
        unset($payload['role_ids']);

        if (!array_key_exists('password', $payload) || trim((string) $payload['password']) === '') {
            unset($payload['password']);
        }

        DB::transaction(function () use ($user, $payload, $teamIds, $roleIds): void {
            $user->update($payload);

            if (is_array($roleIds)) {
                $this->syncRoles($user, $roleIds);
            }

            if (is_array($teamIds)) {
                $this->syncTeams($user, $teamIds);
            }
        });

        return $user->refresh()->load(['teams:id,name,slug', 'roles:id,name,slug']);
    }

    public function delete(User $user): void
    {
        $user->delete();
    }

    /**
     * @param  mixed  $teamIds
     * @return array<int, int>
     */
    protected function normalizeTeamIds(mixed $teamIds): array
    {
        return collect(Arr::wrap($teamIds))
            ->map(fn ($id) => is_numeric($id) ? (int) $id : null)
            ->filter(fn ($id) => is_int($id) && $id > 0)
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @param  mixed  $roleIds
     * @return array<int, int>
     */
    protected function normalizeRoleIds(mixed $roleIds): array
    {
        return collect(Arr::wrap($roleIds))
            ->map(fn ($id) => is_numeric($id) ? (int) $id : null)
            ->filter(fn ($id) => is_int($id) && $id > 0)
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @param  array<int, int>  $roleIds
     */
    protected function syncRoles(User $user, array $roleIds): void
    {
        $user->roles()->sync($roleIds);

        $slugById = Role::query()
            ->whereIn('id', $roleIds)
            ->pluck('slug', 'id');
        $primaryRoleSlug = collect($roleIds)
            ->map(fn (int $id) => $slugById->get($id))
            ->first(fn ($slug) => is_string($slug) && $slug !== '');

        if (is_string($primaryRoleSlug) && $primaryRoleSlug !== '') {
            $user->update(['role' => $primaryRoleSlug]);
        }
    }

    /**
     * Sync user team memberships with default member role.
     *
     * @param  array<int, int>  $teamIds
     */
    protected function syncTeams(User $user, array $teamIds): void
    {
        $existingRoles = $user->teamMemberships()
            ->get(['team_id', 'role'])
            ->mapWithKeys(fn ($membership) => [(int) $membership->team_id => (string) $membership->role->value])
            ->all();

        $syncPayload = collect($teamIds)->mapWithKeys(function (int $teamId) use ($existingRoles): array {
            $role = $existingRoles[$teamId] ?? TeamRole::Member->value;

            return [$teamId => ['role' => $role]];
        })->all();

        $user->teams()->sync($syncPayload);

        $currentTeamId = $user->current_team_id;
        $nextCurrentTeamId = null;

        if ($currentTeamId && in_array($currentTeamId, $teamIds, true)) {
            $nextCurrentTeamId = $currentTeamId;
        } elseif (!empty($teamIds)) {
            $nextCurrentTeamId = $teamIds[0];
        }

        $user->update(['current_team_id' => $nextCurrentTeamId]);
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<int, int>
     */
    protected function resolveTeamIdsForCreate(array $payload, ?User $actor): array
    {
        if ($actor !== null && ! $actor->isSuperAdmin()) {
            return $actor->current_team_id ? [(int) $actor->current_team_id] : [];
        }

        $teamIds = $this->normalizeTeamIds($payload['team_ids'] ?? []);
        if ($teamIds !== []) {
            return $teamIds;
        }

        return ($actor?->current_team_id ?? 0) > 0
            ? [(int) $actor->current_team_id]
            : [];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<int, int>|null
     */
    protected function resolveTeamIdsForUpdate(array $payload, ?User $actor): ?array
    {
        if ($actor !== null && ! $actor->isSuperAdmin()) {
            return null;
        }

        return array_key_exists('team_ids', $payload)
            ? $this->normalizeTeamIds($payload['team_ids'] ?? [])
            : null;
    }
}
