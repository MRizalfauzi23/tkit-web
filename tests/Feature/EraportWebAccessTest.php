<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function grantWebPermissions(User $user, array $permissionSlugs): void
{
    $role = Role::query()->firstOrCreate(
        ['slug' => 'qa-web-tester'],
        ['name' => 'QA Web Tester', 'description' => 'Role for web permission tests'],
    );

    $permissionIds = collect($permissionSlugs)
        ->map(function (string $slug): int {
            return Permission::query()->firstOrCreate(
                ['slug' => $slug],
                ['name' => $slug],
            )->id;
        })
        ->all();

    $role->permissions()->syncWithoutDetaching($permissionIds);
    $user->roles()->syncWithoutDetaching([$role->id]);
}

test('guest is redirected when opening eraport web page', function () {
    $user = User::factory()->create();
    $teamSlug = $user->currentTeam?->slug;

    $this->get("/{$teamSlug}/eraport/aspeks")
        ->assertRedirect(route('login'));
});

test('authenticated user without eraport permission cannot open eraport pages', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    $teamSlug = $user->currentTeam?->slug;

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/aspeks")
        ->assertForbidden();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/observasis")
        ->assertForbidden();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/raports")
        ->assertForbidden();
});

test('master permission can open aspek, indikator, and skala pages', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantWebPermissions($user, ['eraport.master.manage']);
    $teamSlug = $user->currentTeam?->slug;

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/aspeks")
        ->assertOk();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/indikators")
        ->assertOk();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/skala-capaians")
        ->assertOk();
});

test('observasi permission can only open observasi page', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantWebPermissions($user, ['eraport.observasi.manage']);
    $teamSlug = $user->currentTeam?->slug;

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/observasis")
        ->assertOk();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/aspeks")
        ->assertForbidden();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/raports")
        ->assertForbidden();
});

test('raport permission can open raport page', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantWebPermissions($user, ['eraport.raport.manage']);
    $teamSlug = $user->currentTeam?->slug;

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/raports")
        ->assertOk();

    $this->actingAs($user)
        ->get("/{$teamSlug}/eraport/aspeks")
        ->assertForbidden();
});

