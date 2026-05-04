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
        Schema::table('eraport_daily_assessments', function (Blueprint $table): void {
            $table->unique(
                ['team_id', 'tanggal_penilaian', 'pendaftar_id', 'eraport_indikator_id'],
                'daily_assessments_team_date_student_indicator_unique',
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_daily_assessments', function (Blueprint $table): void {
            $table->dropUnique('daily_assessments_team_date_student_indicator_unique');
        });
    }
};

