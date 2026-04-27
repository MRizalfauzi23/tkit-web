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
        Schema::create('eraport_observasis', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pendaftar_id')->constrained('pendaftars')->cascadeOnDelete();
            $table->foreignId('eraport_indikator_id')->nullable()->constrained('eraport_indikators')->nullOnDelete();
            $table->foreignId('guru_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('tanggal_observasi');
            $table->text('catatan');
            $table->string('bukti_url', 255)->nullable();
            $table->timestamps();

            $table->index(['pendaftar_id', 'tanggal_observasi'], 'eraport_observasis_student_date_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eraport_observasis');
    }
};

