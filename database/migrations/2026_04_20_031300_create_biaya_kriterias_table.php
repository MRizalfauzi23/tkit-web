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
        Schema::create('biaya_kriterias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('biaya_id')->constrained('biayas')->cascadeOnDelete();
            $table->enum('asal_sekolah_tipe', ['almultazam', 'lainnya'])->nullable();
            $table->boolean('is_sdm_almultazam')->nullable();
            $table->unsignedSmallInteger('prioritas')->default(100);
            $table->boolean('is_active')->default(true);
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->index(['biaya_id', 'is_active']);
            $table->index(['is_active', 'prioritas']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('biaya_kriterias');
    }
};
