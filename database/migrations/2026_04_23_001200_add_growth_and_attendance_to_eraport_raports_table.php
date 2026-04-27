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
        Schema::table('eraport_raports', function (Blueprint $table): void {
            $table->decimal('berat_badan', 5, 2)->nullable()->after('catatan_kepala_sekolah');
            $table->unsignedSmallInteger('tinggi_badan')->nullable()->after('berat_badan');
            $table->unsignedSmallInteger('kehadiran_sakit')->nullable()->after('tinggi_badan');
            $table->unsignedSmallInteger('kehadiran_izin')->nullable()->after('kehadiran_sakit');
            $table->unsignedSmallInteger('kehadiran_alpha')->nullable()->after('kehadiran_izin');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_raports', function (Blueprint $table): void {
            $table->dropColumn([
                'berat_badan',
                'tinggi_badan',
                'kehadiran_sakit',
                'kehadiran_izin',
                'kehadiran_alpha',
            ]);
        });
    }
};
