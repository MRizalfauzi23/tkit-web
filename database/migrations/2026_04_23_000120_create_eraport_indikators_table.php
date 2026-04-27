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
        Schema::create('eraport_indikators', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('eraport_aspek_id')->constrained('eraport_aspeks')->restrictOnDelete();
            $table->string('kode', 30)->unique();
            $table->string('kelompok', 30)->default('tk_b');
            $table->unsignedTinyInteger('semester')->nullable();
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->text('indikator');
            $table->boolean('is_active')->default(true);
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eraport_indikators');
    }
};

