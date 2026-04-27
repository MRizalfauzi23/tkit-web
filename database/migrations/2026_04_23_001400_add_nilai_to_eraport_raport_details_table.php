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
        Schema::table('eraport_raport_details', function (Blueprint $table): void {
            $table->unsignedTinyInteger('nilai')->nullable()->after('eraport_skala_capaian_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_raport_details', function (Blueprint $table): void {
            $table->dropColumn('nilai');
        });
    }
};
