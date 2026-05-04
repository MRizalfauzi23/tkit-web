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
        Schema::create('eraport_daily_assessments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('team_id')->nullable()->constrained('teams')->nullOnDelete();
            $table->foreignId('pendaftar_id')->constrained('pendaftars')->cascadeOnDelete();
            $table->foreignId('eraport_indikator_id')->constrained('eraport_indikators')->cascadeOnDelete();
            $table->foreignId('guru_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('tanggal_penilaian');
            $table->unsignedTinyInteger('nilai');
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->index('team_id');
            $table->index(['pendaftar_id', 'tanggal_penilaian'], 'daily_assessments_student_date_idx');
            $table->index(['eraport_indikator_id', 'tanggal_penilaian'], 'daily_assessments_indicator_date_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eraport_daily_assessments');
    }
};

