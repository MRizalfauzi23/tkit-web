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
            $table->string('nama_panggilan', 100)->nullable()->after('nama_lengkap');
            $table->string('hobi', 150)->nullable()->after('nama_panggilan');
            $table->string('cita_cita', 150)->nullable()->after('hobi');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropColumn(['nama_panggilan', 'hobi', 'cita_cita']);
        });
    }
};
