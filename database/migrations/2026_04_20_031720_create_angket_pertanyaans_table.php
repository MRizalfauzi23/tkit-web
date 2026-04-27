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
        Schema::create('angket_pertanyaans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('angket_section_id')->constrained('angket_sections')->cascadeOnDelete();
            $table->string('kode', 30)->nullable();
            $table->text('label_pertanyaan');
            $table->enum('tipe_pertanyaan', ['text', 'textarea', 'radio', 'checkbox', 'select', 'boolean']);
            $table->boolean('is_required')->default(false);
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->json('opsi_jawaban')->nullable();
            $table->string('placeholder', 255)->nullable();
            $table->text('help_text')->nullable();
            $table->boolean('has_followup')->default(false);
            $table->string('followup_label', 255)->nullable();
            $table->enum('followup_input_type', ['text', 'textarea', 'number'])->nullable();
            $table->boolean('followup_required')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['angket_section_id', 'kode']);
            $table->unique(['angket_section_id', 'urutan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('angket_pertanyaans');
    }
};
