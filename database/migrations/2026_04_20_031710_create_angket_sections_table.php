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
        Schema::create('angket_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('angket_form_id')->constrained('angket_forms')->cascadeOnDelete();
            $table->string('kode', 30);
            $table->string('nama', 150);
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->boolean('is_active')->default(true);
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->unique(['angket_form_id', 'kode']);
            $table->unique(['angket_form_id', 'urutan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('angket_sections');
    }
};
