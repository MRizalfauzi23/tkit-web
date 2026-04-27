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
        Schema::create('angket_jawabans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('angket_pendaftar_session_id')->constrained('angket_pendaftar_sessions')->cascadeOnDelete();
            $table->foreignId('pendaftar_id')->constrained('pendaftars')->cascadeOnDelete();
            $table->foreignId('angket_form_id')->constrained('angket_forms')->restrictOnDelete();
            $table->foreignId('angket_pertanyaan_id')->constrained('angket_pertanyaans')->restrictOnDelete();
            $table->string('pertanyaan_kode', 30)->nullable();
            $table->text('pertanyaan_label');
            $table->string('tipe_pertanyaan', 30);
            $table->boolean('is_required')->default(false);
            $table->longText('jawaban_value')->nullable();
            $table->json('jawaban_json')->nullable();
            $table->longText('followup_value')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamps();

            $table->unique(['angket_pendaftar_session_id', 'angket_pertanyaan_id'], 'angket_jawaban_unique');
            $table->index(['pendaftar_id', 'angket_form_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('angket_jawabans');
    }
};
