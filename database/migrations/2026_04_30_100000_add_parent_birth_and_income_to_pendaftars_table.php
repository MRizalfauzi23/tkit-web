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
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->string('tempat_lahir_ayah', 100)->nullable()->after('nama_ayah');
            $table->date('tanggal_lahir_ayah')->nullable()->after('tempat_lahir_ayah');
            $table->string('pekerjaan_ayah', 150)->nullable()->after('tanggal_lahir_ayah');
            $table->string('penghasilan_ayah', 100)->nullable()->after('pekerjaan_ayah');

            $table->string('tempat_lahir_ibu', 100)->nullable()->after('nama_ibu');
            $table->date('tanggal_lahir_ibu')->nullable()->after('tempat_lahir_ibu');
            $table->string('pekerjaan_ibu', 150)->nullable()->after('tanggal_lahir_ibu');
            $table->string('penghasilan_ibu', 100)->nullable()->after('pekerjaan_ibu');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropColumn([
                'tempat_lahir_ayah',
                'tanggal_lahir_ayah',
                'pekerjaan_ayah',
                'penghasilan_ayah',
                'tempat_lahir_ibu',
                'tanggal_lahir_ibu',
                'pekerjaan_ibu',
                'penghasilan_ibu',
            ]);
        });
    }
};
