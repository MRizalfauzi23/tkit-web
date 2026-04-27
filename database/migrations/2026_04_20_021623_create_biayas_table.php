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
        Schema::create('biayas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tahun_ajaran_id')->constrained('tahun_ajarans')->restrictOnDelete();
            $table->foreignId('kelas_id')->nullable()->constrained('kelas')->nullOnDelete();
            $table->foreignId('gelombang_ppdb_id')->nullable()->constrained('gelombang_ppdbs')->nullOnDelete();
            $table->foreignId('jenis_pembayaran_id')->constrained('jenis_pembayarans')->restrictOnDelete();
            $table->decimal('nominal', 15, 2);
            $table->date('tanggal_mulai_berlaku')->nullable();
            $table->date('tanggal_selesai_berlaku')->nullable();
            $table->boolean('is_active')->default(true);
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->index(['tahun_ajaran_id', 'kelas_id']);
            $table->index(['tahun_ajaran_id', 'gelombang_ppdb_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('biayas');
    }
};
