<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->string('sdm_status', 20)->default('tidak')->after('is_sdm_almultazam');
        });
    }

    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropColumn('sdm_status');
        });
    }
};

