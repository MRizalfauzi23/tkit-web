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
        Schema::create('pembayaran_seleksis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftar_id')->constrained('pendaftars')->cascadeOnDelete();
            $table->foreignId('biaya_id')->constrained('biayas')->restrictOnDelete();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();

            $table->string('kode_pembayaran', 50)->unique();
            $table->decimal('nominal_tagihan', 15, 2);
            $table->decimal('nominal_bayar', 15, 2)->nullable();
            $table->date('tanggal_bayar')->nullable();
            $table->string('metode_pembayaran', 50)->nullable();
            $table->string('bukti_pembayaran_path')->nullable();
            $table->enum('status_pembayaran', ['pending', 'menunggu_verifikasi', 'lunas', 'ditolak'])->default('pending');
            $table->timestamp('verified_at')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->index(['pendaftar_id', 'status_pembayaran']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayaran_seleksis');
    }
};
