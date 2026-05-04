<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            if (! Schema::hasColumn('eraport_skala_capaians', 'nilai')) {
                $table->unsignedTinyInteger('nilai')->nullable()->after('nama');
            }
        });

        DB::table('eraport_skala_capaians')
            ->whereNull('nilai')
            ->whereBetween('urutan', [1, 4])
            ->update(['nilai' => DB::raw('urutan')]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('eraport_skala_capaians', 'nilai')) {
            return;
        }

        Schema::table('eraport_skala_capaians', function (Blueprint $table): void {
            $table->dropColumn('nilai');
        });
    }
};

