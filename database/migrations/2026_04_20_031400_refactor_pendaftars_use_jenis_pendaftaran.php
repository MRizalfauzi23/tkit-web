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
        if (! Schema::hasTable('jenis_pendaftarans')) {
            return;
        }

        $now = now();

        DB::table('jenis_pendaftarans')->insertOrIgnore([
            [
                'kode' => 'BARU',
                'nama' => 'Siswa Baru',
                'prefix_kode' => 'PRSB',
                'padding_length' => 3,
                'padding_char' => '0',
                'is_active' => true,
                'keterangan' => 'Jenis pendaftaran siswa baru',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'kode' => 'PINDAHAN',
                'nama' => 'Siswa Pindahan',
                'prefix_kode' => 'PRSP',
                'padding_length' => 3,
                'padding_char' => '0',
                'is_active' => true,
                'keterangan' => 'Jenis pendaftaran siswa pindahan',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        if (! Schema::hasTable('pendaftars')) {
            return;
        }

        if (! Schema::hasColumn('pendaftars', 'jenis_pendaftaran_id')) {
            Schema::table('pendaftars', function (Blueprint $table): void {
                $table->unsignedBigInteger('jenis_pendaftaran_id')->nullable()->after('kelas_id');
            });
        }

        if (Schema::hasColumn('pendaftars', 'status_daftar')) {
            $idBaru = DB::table('jenis_pendaftarans')->where('kode', 'BARU')->value('id');
            $idPindahan = DB::table('jenis_pendaftarans')->where('kode', 'PINDAHAN')->value('id');

            DB::table('pendaftars')
                ->where('status_daftar', 'baru')
                ->update(['jenis_pendaftaran_id' => $idBaru]);

            DB::table('pendaftars')
                ->where('status_daftar', 'pindahan')
                ->update(['jenis_pendaftaran_id' => $idPindahan]);

            Schema::table('pendaftars', function (Blueprint $table): void {
                $table->dropColumn('status_daftar');
            });
        }

        $foreignKeyExists = $this->foreignKeyExists();

        if (! $foreignKeyExists) {
            Schema::table('pendaftars', function (Blueprint $table): void {
                $table->foreign('jenis_pendaftaran_id')
                    ->references('id')
                    ->on('jenis_pendaftarans')
                    ->restrictOnDelete();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('pendaftars')) {
            return;
        }

        $foreignKeyExists = $this->foreignKeyExists();

        if ($foreignKeyExists) {
            Schema::table('pendaftars', function (Blueprint $table): void {
                $table->dropForeign(['jenis_pendaftaran_id']);
            });
        }

        if (! Schema::hasColumn('pendaftars', 'status_daftar')) {
            Schema::table('pendaftars', function (Blueprint $table): void {
                $table->enum('status_daftar', ['baru', 'pindahan'])->nullable()->after('nomor_pendaftaran');
            });
        }
    }

    /**
     * Detect FK existence safely for current database driver.
     */
    private function foreignKeyExists(): bool
    {
        $driver = DB::connection()->getDriverName();

        if (! in_array($driver, ['mysql', 'mariadb'], true)) {
            // Non-MySQL drivers (like sqlite in tests) don't expose information_schema in this form.
            return true;
        }

        return DB::table('information_schema.KEY_COLUMN_USAGE')
            ->where('TABLE_SCHEMA', DB::raw('DATABASE()'))
            ->where('TABLE_NAME', 'pendaftars')
            ->where('COLUMN_NAME', 'jenis_pendaftaran_id')
            ->where('REFERENCED_TABLE_NAME', 'jenis_pendaftarans')
            ->exists();
    }
};
