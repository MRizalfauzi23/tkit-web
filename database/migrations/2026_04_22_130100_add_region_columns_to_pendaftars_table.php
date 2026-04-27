<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->char('provinsi_code', 2)->nullable()->after('alamat');
            $table->string('provinsi_nama', 255)->nullable()->after('provinsi_code');
            $table->char('kabupaten_code', 4)->nullable()->after('provinsi_nama');
            $table->string('kabupaten_nama', 255)->nullable()->after('kabupaten_code');
            $table->char('kecamatan_code', 7)->nullable()->after('kabupaten_nama');
            $table->string('kecamatan_nama', 255)->nullable()->after('kecamatan_code');
            $table->char('desa_code', 10)->nullable()->after('kecamatan_nama');
            $table->string('desa_nama', 255)->nullable()->after('desa_code');
        });
    }

    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropColumn([
                'provinsi_code',
                'provinsi_nama',
                'kabupaten_code',
                'kabupaten_nama',
                'kecamatan_code',
                'kecamatan_nama',
                'desa_code',
                'desa_nama',
            ]);
        });
    }
};
