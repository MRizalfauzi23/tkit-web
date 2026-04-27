<?php

namespace Database\Seeders;

use App\Models\Biaya;
use App\Models\BiayaKriteria;
use App\Models\GelombangPpdb;
use App\Models\JenisPendaftaran;
use App\Models\JenisPembayaran;
use App\Models\Kelas;
use App\Models\Surat;
use App\Models\Tahap;
use App\Models\TahunAjaran;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MasterDataSeeder extends Seeder
{
    /**
     * Seed PPDB master data.
     */
    public function run(): void
    {
        DB::transaction(function (): void {
            TahunAjaran::query()->update(['is_active' => false]);

            $tahunAjaranAktif = TahunAjaran::updateOrCreate(
                ['kode' => '2026/2027'],
                [
                    'nama' => 'Tahun Ajaran 2026/2027',
                    'tanggal_mulai' => '2026-07-01',
                    'tanggal_selesai' => '2027-06-30',
                    'is_active' => true,
                    'keterangan' => 'Tahun ajaran aktif default untuk PPDB',
                ],
            );

            $kelasA = Kelas::updateOrCreate(
                ['kode' => 'KLS-A'],
                [
                    'nama' => 'Kelas A',
                    'urutan' => 1,
                    'kuota_pindahan' => 10,
                    'is_active' => true,
                    'keterangan' => 'Kelas tujuan reguler A',
                ],
            );

            $kelasB = Kelas::updateOrCreate(
                ['kode' => 'KLS-B'],
                [
                    'nama' => 'Kelas B',
                    'urutan' => 2,
                    'kuota_pindahan' => 10,
                    'is_active' => true,
                    'keterangan' => 'Kelas tujuan reguler B',
                ],
            );

            JenisPendaftaran::updateOrCreate(
                ['kode' => 'BARU'],
                [
                    'nama' => 'Siswa Baru',
                    'prefix_kode' => 'PRSB',
                    'padding_length' => 3,
                    'padding_char' => '0',
                    'is_active' => true,
                    'keterangan' => 'Jenis pendaftaran siswa baru',
                ],
            );

            JenisPendaftaran::updateOrCreate(
                ['kode' => 'PINDAHAN'],
                [
                    'nama' => 'Siswa Pindahan',
                    'prefix_kode' => 'PRSP',
                    'padding_length' => 3,
                    'padding_char' => '0',
                    'is_active' => true,
                    'keterangan' => 'Jenis pendaftaran siswa pindahan',
                ],
            );

            $jenisPembayaranSeleksi = JenisPembayaran::updateOrCreate(
                ['kode' => 'SELEKSI'],
                [
                    'nama' => 'Biaya Seleksi',
                    'is_active' => true,
                    'keterangan' => 'Komponen biaya seleksi awal pendaftaran',
                ],
            );

            $gelombang1 = GelombangPpdb::updateOrCreate(
                [
                    'tahun_ajaran_id' => $tahunAjaranAktif->id,
                    'kode' => 'GLB-1',
                ],
                [
                    'nama' => 'Gelombang 1',
                    'tanggal_mulai' => '2026-09-01',
                    'tanggal_selesai' => '2026-12-31',
                    'is_active' => true,
                    'keterangan' => 'Gelombang awal PPDB',
                ],
            );

            Tahap::updateOrCreate(
                [
                    'gelombang_ppdb_id' => $gelombang1->id,
                    'kode' => 'REG',
                ],
                [
                    'nama' => 'Registrasi',
                    'urutan' => 1,
                    'tanggal_mulai' => '2026-09-01',
                    'tanggal_selesai' => '2026-11-30',
                    'is_active' => true,
                    'keterangan' => 'Tahap input data pendaftaran',
                ],
            );

            Tahap::updateOrCreate(
                [
                    'gelombang_ppdb_id' => $gelombang1->id,
                    'kode' => 'VFS',
                ],
                [
                    'nama' => 'Verifikasi',
                    'urutan' => 2,
                    'tanggal_mulai' => '2026-12-01',
                    'tanggal_selesai' => '2026-12-20',
                    'is_active' => true,
                    'keterangan' => 'Tahap verifikasi berkas pendaftaran',
                ],
            );

            Surat::updateOrCreate(
                ['kode' => 'KELULUSAN'],
                [
                    'nama' => 'Surat Kelulusan PPDB',
                    'jenis' => 'hasil_seleksi',
                    'template_path' => null,
                    'is_active' => true,
                    'keterangan' => 'Template surat pengumuman hasil seleksi',
                ],
            );

            $biayaSeleksiKhusus = Biaya::updateOrCreate(
                [
                    'tahun_ajaran_id' => $tahunAjaranAktif->id,
                    'gelombang_ppdb_id' => $gelombang1->id,
                    'jenis_pembayaran_id' => $jenisPembayaranSeleksi->id,
                    'keterangan' => 'Tarif khusus seleksi',
                ],
                [
                    'kelas_id' => null,
                    'nominal' => 150000,
                    'tanggal_mulai_berlaku' => '2026-09-01',
                    'tanggal_selesai_berlaku' => '2026-12-31',
                    'is_active' => true,
                ],
            );

            $biayaSeleksiUmum = Biaya::updateOrCreate(
                [
                    'tahun_ajaran_id' => $tahunAjaranAktif->id,
                    'gelombang_ppdb_id' => $gelombang1->id,
                    'jenis_pembayaran_id' => $jenisPembayaranSeleksi->id,
                    'keterangan' => 'Tarif umum seleksi',
                ],
                [
                    'kelas_id' => null,
                    'nominal' => 300000,
                    'tanggal_mulai_berlaku' => '2026-09-01',
                    'tanggal_selesai_berlaku' => '2026-12-31',
                    'is_active' => true,
                ],
            );

            BiayaKriteria::updateOrCreate(
                [
                    'biaya_id' => $biayaSeleksiKhusus->id,
                    'asal_sekolah_tipe' => 'almultazam',
                    'is_sdm_almultazam' => null,
                ],
                [
                    'prioritas' => 10,
                    'is_active' => true,
                    'keterangan' => 'Tarif khusus untuk asal sekolah Almultazam',
                ],
            );

            BiayaKriteria::updateOrCreate(
                [
                    'biaya_id' => $biayaSeleksiKhusus->id,
                    'asal_sekolah_tipe' => null,
                    'is_sdm_almultazam' => true,
                ],
                [
                    'prioritas' => 20,
                    'is_active' => true,
                    'keterangan' => 'Tarif khusus untuk anak SDM Almultazam',
                ],
            );

            BiayaKriteria::updateOrCreate(
                [
                    'biaya_id' => $biayaSeleksiUmum->id,
                    'asal_sekolah_tipe' => 'lainnya',
                    'is_sdm_almultazam' => false,
                ],
                [
                    'prioritas' => 100,
                    'is_active' => true,
                    'keterangan' => 'Tarif umum untuk pendaftar non khusus',
                ],
            );

            // Keep at least two kelas active and ordered.
            $kelasA->refresh();
            $kelasB->refresh();
        });
    }
}
