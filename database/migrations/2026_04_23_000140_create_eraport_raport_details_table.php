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
        Schema::create('eraport_raport_details', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('eraport_raport_id')->constrained('eraport_raports')->cascadeOnDelete();
            $table->foreignId('eraport_indikator_id')->constrained('eraport_indikators')->restrictOnDelete();
            $table->foreignId('eraport_skala_capaian_id')->nullable()->constrained('eraport_skala_capaians')->nullOnDelete();
            $table->text('narasi')->nullable();
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->timestamps();

            $table->unique(
                ['eraport_raport_id', 'eraport_indikator_id'],
                'eraport_raport_details_unique_item'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eraport_raport_details');
    }
};

