<?php

namespace Database\Seeders;

use App\Models\EraportAspek;
use App\Models\EraportIndikator;
use App\Models\EraportSkalaCapaian;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EraportMasterSeeder extends Seeder
{
    /**
     * @return array<int, array{kode: string, nama: string, urutan: int}>
     */
    public static function defaultAspeks(): array
    {
        return [
            ['kode' => 'NAP', 'nama' => 'Nilai Agama dan Budi Pekerti', 'urutan' => 1],
            ['kode' => 'JATIDIRI', 'nama' => 'Jati Diri', 'urutan' => 2],
            ['kode' => 'LITSTEM', 'nama' => 'Literasi dan STEAM Dasar', 'urutan' => 3],
            ['kode' => 'MOTORIK', 'nama' => 'Perkembangan Motorik', 'urutan' => 4],
            ['kode' => 'SOSEM', 'nama' => 'Sosial Emosional', 'urutan' => 5],
            ['kode' => 'SENI', 'nama' => 'Seni dan Kreativitas', 'urutan' => 6],
        ];
    }

    /**
     * @return array<int, array{
     *     aspek_kode: string,
     *     kode: string,
     *     kelompok: string,
     *     semester: int,
     *     urutan: int,
     *     indikator: string
     * }>
     */
    public static function defaultIndikators(): array
    {
        return [
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Menirukan doa pendek sebelum memulai kegiatan.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mengenal perilaku santun saat berinteraksi.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Mengikuti kegiatan ibadah sederhana bersama teman.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menyebutkan contoh perilaku baik di rumah dan sekolah.'],

            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Menyebutkan nama panggilan dan jenis kelamin dengan benar.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mulai mandiri dalam merapikan perlengkapan belajar.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Berani tampil sederhana di depan kelas.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Mengerjakan kegiatan sederhana sampai selesai.'],

            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mengenal bentuk simbol huruf awal nama sendiri.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Membedakan ukuran benda besar dan kecil.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Mengenal angka 1 sampai 10 melalui permainan.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Mengelompokkan benda berdasarkan satu ciri sederhana.'],

            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Melakukan gerak dasar berjalan, berlari, dan melompat.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Memegang pensil atau krayon dengan kontrol yang mulai baik.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Menjaga koordinasi tubuh dalam permainan sederhana.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menggunting dan menempel pola sederhana dengan rapi.'],

            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mau bermain bersama dan mengikuti aturan sederhana.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Menyampaikan perasaan dasar dengan bantuan guru.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Menunggu giliran saat kegiatan kelompok.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menunjukkan kepedulian kepada teman saat diminta.'],

            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKA-S1-01', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Membuat coretan atau gambar bebas sesuai imajinasi.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKA-S1-02', 'kelompok' => 'tk_a', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mengikuti lagu anak dengan gerakan sederhana.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKA-S2-01', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Mengombinasikan warna pada karya seni sederhana.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKA-S2-02', 'kelompok' => 'tk_a', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Berpartisipasi dalam penampilan seni kelas kecil.'],

            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mengenal doa harian sederhana sebelum dan sesudah kegiatan.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Menunjukkan sikap sopan santun kepada guru dan teman.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Melaksanakan ibadah sederhana dengan pendampingan.'],
            ['aspek_kode' => 'NAP', 'kode' => 'NAP-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menyebutkan perilaku baik yang mencerminkan akhlak mulia.'],

            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mengenal identitas diri seperti nama lengkap dan usia.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Menunjukkan kemandirian dalam kegiatan harian sederhana.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Memiliki rasa percaya diri saat menyampaikan pendapat.'],
            ['aspek_kode' => 'JATIDIRI', 'kode' => 'JAT-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menyelesaikan tugas sederhana tanpa banyak bantuan.'],

            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mengenal huruf vokal dan beberapa huruf konsonan.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mengelompokkan benda berdasarkan warna atau bentuk.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Menyebutkan bunyi awal kata dari benda di sekitar.'],
            ['aspek_kode' => 'LITSTEM', 'kode' => 'LIT-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Mengenal konsep bilangan dan urutan angka sederhana.'],

            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Melakukan gerakan lokomotor seperti berlari dan melompat.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Menggunakan alat tulis dan gunting dengan koordinasi baik.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Menjaga keseimbangan tubuh saat aktivitas fisik terarah.'],
            ['aspek_kode' => 'MOTORIK', 'kode' => 'MOT-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menyelesaikan aktivitas motorik halus yang lebih rinci.'],

            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mau berbagi dan bergiliran saat bermain bersama teman.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mengenali emosi dasar pada diri sendiri dan orang lain.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Menyelesaikan konflik sederhana dengan arahan guru.'],
            ['aspek_kode' => 'SOSEM', 'kode' => 'SOS-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menunjukkan empati terhadap teman yang membutuhkan bantuan.'],

            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKB-S1-01', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 1, 'indikator' => 'Mengekspresikan diri melalui gambar atau karya sederhana.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKB-S1-02', 'kelompok' => 'tk_b', 'semester' => 1, 'urutan' => 2, 'indikator' => 'Mengikuti irama lagu dan gerak dengan antusias.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKB-S2-01', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 1, 'indikator' => 'Membuat karya kolase sederhana dengan kreativitas sendiri.'],
            ['aspek_kode' => 'SENI', 'kode' => 'SEN-TKB-S2-02', 'kelompok' => 'tk_b', 'semester' => 2, 'urutan' => 2, 'indikator' => 'Menampilkan karya atau gerak seni di depan kelompok kecil.'],
        ];
    }

    /**
     * @return array<int, array{
     *     kode: string,
     *     nama: string,
     *     urutan: int,
     *     deskripsi: string
     * }>
     */
    public static function defaultSkalaCapaians(): array
    {
        return [
            [
                'kode' => 'BB',
                'nama' => 'Belum Berkembang',
                'urutan' => 1,
                'deskripsi' => 'Anak masih memerlukan stimulasi dan pendampingan intensif.',
            ],
            [
                'kode' => 'MB',
                'nama' => 'Mulai Berkembang',
                'urutan' => 2,
                'deskripsi' => 'Anak mulai menunjukkan indikator dengan bantuan guru.',
            ],
            [
                'kode' => 'BSH',
                'nama' => 'Berkembang Sesuai Harapan',
                'urutan' => 3,
                'deskripsi' => 'Anak menunjukkan indikator secara konsisten sesuai tahap usia.',
            ],
            [
                'kode' => 'BSB',
                'nama' => 'Berkembang Sangat Baik',
                'urutan' => 4,
                'deskripsi' => 'Anak melampaui indikator dan mampu menjadi teladan.',
            ],
        ];
    }

    /**
     * Seed default PAUD/TK e-raport master data.
     */
    public function run(): void
    {
        DB::transaction(function (): void {
            $aspeks = self::defaultAspeks();

            foreach ($aspeks as $aspek) {
                EraportAspek::query()->updateOrCreate(
                    ['kode' => $aspek['kode']],
                    [
                        'nama' => $aspek['nama'],
                        'urutan' => $aspek['urutan'],
                        'is_active' => true,
                    ],
                );
            }

            $aspekIdByKode = EraportAspek::query()->pluck('id', 'kode');

            $indikators = self::defaultIndikators();

            foreach ($indikators as $indikator) {
                $aspekId = $aspekIdByKode[$indikator['aspek_kode']] ?? null;

                if ($aspekId === null) {
                    continue;
                }

                EraportIndikator::query()->updateOrCreate(
                    ['kode' => $indikator['kode']],
                    [
                        'eraport_aspek_id' => (int) $aspekId,
                        'kelompok' => $indikator['kelompok'],
                        'semester' => $indikator['semester'],
                        'urutan' => $indikator['urutan'],
                        'urutan_cetak' => $indikator['urutan_cetak'] ?? $indikator['urutan'],
                        'indikator' => $indikator['indikator'],
                        'kategori' => $indikator['kategori'] ?? null,
                        'sub_tahap' => $indikator['sub_tahap'] ?? null,
                        'is_active' => true,
                    ],
                );
            }

            $skalaCapaians = self::defaultSkalaCapaians();

            foreach ($skalaCapaians as $skala) {
                EraportSkalaCapaian::query()->updateOrCreate(
                    ['kode' => $skala['kode']],
                    [
                        'nama' => $skala['nama'],
                        'urutan' => $skala['urutan'],
                        'deskripsi' => $skala['deskripsi'],
                        'is_active' => true,
                    ],
                );
            }
        });
    }
}
