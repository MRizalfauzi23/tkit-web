<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->string('description', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('permissions', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->string('description', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('permission_role', function (Blueprint $table): void {
            $table->foreignId('permission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();

            $table->primary(['permission_id', 'role_id']);
        });

        Schema::create('role_user', function (Blueprint $table): void {
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->primary(['role_id', 'user_id']);
        });

        if (! Schema::hasColumn('users', 'role')) {
            return;
        }

        $now = now();
        $existingRoles = DB::table('users')
            ->whereNotNull('role')
            ->where('role', '!=', '')
            ->distinct()
            ->pluck('role')
            ->map(fn (string $role): string => trim($role))
            ->filter()
            ->values();

        foreach ($existingRoles as $role) {
            $slug = Str::of($role)->lower()->replace(' ', '-')->value();

            DB::table('roles')->insertOrIgnore([
                'name' => Str::headline(str_replace('-', ' ', $slug)),
                'slug' => $slug,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        $roleMap = DB::table('roles')->pluck('id', 'slug');

        DB::table('users')
            ->whereNotNull('role')
            ->where('role', '!=', '')
            ->get(['id', 'role'])
            ->each(function (object $user) use ($roleMap): void {
                $slug = Str::of((string) $user->role)->trim()->lower()->replace(' ', '-')->value();
                $roleId = $roleMap[$slug] ?? null;

                if (! $roleId) {
                    return;
                }

                DB::table('role_user')->insertOrIgnore([
                    'role_id' => $roleId,
                    'user_id' => $user->id,
                ]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('role_user');
        Schema::dropIfExists('permission_role');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
    }
};
