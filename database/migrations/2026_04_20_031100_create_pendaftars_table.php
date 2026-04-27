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
        Schema::create('pendaftars', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained()->cascadeOnDelete()->unique();
            $table->foreignId('tahun_ajaran_id')->constrained('tahun_ajarans')->restrictOnDelete();
            $table->foreignId('gelombang_ppdb_id')->constrained('gelombang_ppdbs')->restrictOnDelete();
            $table->foreignId('kelas_id')->nullable()->constrained('kelas')->nullOnDelete();
            $table->foreignId('jenis_pendaftaran_id')->constrained('jenis_pendaftarans')->restrictOnDelete();

            $table->string('nomor_pendaftaran', 50)->unique();
            $table->string('jalur_pendaftaran', 100)->nullable();
            $table->enum('status_seleksi', ['draft', 'submit', 'verifikasi', 'lulus', 'tidak_lulus'])->default('draft');

            $table->string('nama_lengkap', 150);
            $table->char('nik', 16)->nullable()->unique();
            $table->string('tempat_lahir', 100);
            $table->date('tanggal_lahir');
            $table->enum('jenis_kelamin', ['L', 'P']);
            $table->text('alamat');
            $table->enum('asal_sekolah_tipe', ['almultazam', 'lainnya'])->default('almultazam');
            $table->string('asal_sekolah_lainnya', 150)->nullable();

            $table->string('nama_ayah', 150);
            $table->string('pendidikan_ayah', 100)->nullable();
            $table->string('no_hp_ayah', 20);

            $table->string('nama_ibu', 150);
            $table->string('pendidikan_ibu', 100)->nullable();
            $table->string('no_hp_ibu', 20);
            $table->boolean('is_sdm_almultazam')->default(false);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pendaftars');
    }
};
