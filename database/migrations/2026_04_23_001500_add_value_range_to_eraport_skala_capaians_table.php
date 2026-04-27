<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            $table->unsignedTinyInteger('min_nilai')->nullable()->after('skor');
            $table->unsignedTinyInteger('max_nilai')->nullable()->after('min_nilai');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            $table->dropColumn(['min_nilai', 'max_nilai']);
        });
    }
};
