<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminAccountSeeder extends Seeder
{
    /**
     * Seed default admin account.
     */
    public function run(): void
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => 'admin'],
            [
                'name' => 'Admin',
                'description' => 'Administrator sistem',
            ],
        );

        $admin = User::query()->updateOrCreate(
            ['username' => env('ADMIN_USERNAME', 'admin')],
            [
                'name' => env('ADMIN_NAME', 'Administrator'),
                'email' => env('ADMIN_EMAIL', 'admin@tkit.local'),
                'phone' => env('ADMIN_PHONE', null),
                'password' => env('ADMIN_PASSWORD', 'admin12345'),
                'role' => 'admin',
                'is_active' => true,
            ],
        );

        $admin->roles()->syncWithoutDetaching([$role->id]);
    }
}
