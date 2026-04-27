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
        if (! Schema::hasColumn('eraport_skala_capaians', 'skor')) {
            return;
        }

        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            $table->dropColumn('skor');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('eraport_skala_capaians', 'skor')) {
            return;
        }

        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            $table->unsignedTinyInteger('skor')->default(1);
        });
    }
};

