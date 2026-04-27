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
        Schema::table('eraport_indikators', function (Blueprint $table): void {
            $table->string('kategori', 150)->nullable()->after('indikator');
            $table->string('sub_tahap', 150)->nullable()->after('kategori');
            $table->unsignedSmallInteger('urutan_cetak')->nullable()->after('urutan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_indikators', function (Blueprint $table): void {
            $table->dropColumn(['kategori', 'sub_tahap', 'urutan_cetak']);
        });
    }
};
