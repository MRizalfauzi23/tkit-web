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
        Schema::create('angket_pendaftar_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftar_id')->constrained('pendaftars')->cascadeOnDelete();
            $table->foreignId('angket_form_id')->constrained('angket_forms')->restrictOnDelete();
            $table->enum('status_angket', ['belum_diisi', 'sedang_diisi', 'belum_lengkap', 'sudah_isi'])->default('belum_diisi');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('last_activity_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->boolean('is_locked')->default(false);
            $table->timestamps();

            $table->unique(['pendaftar_id', 'angket_form_id'], 'angket_session_unique');
            $table->index(['status_angket', 'last_activity_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('angket_pendaftar_sessions');
    }
};
