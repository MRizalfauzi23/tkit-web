<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('users')
            ->where('id', 1)
            ->where('username', 'admin')
            ->update([
                'role' => 'superadmin',
                'updated_at' => now(),
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('users')
            ->where('id', 1)
            ->where('username', 'admin')
            ->where('role', 'superadmin')
            ->update([
                'role' => 'admin',
                'updated_at' => now(),
            ]);
    }
};

