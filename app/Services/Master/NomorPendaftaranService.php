<?php

namespace App\Services\Master;

use App\Models\JenisPendaftaran;
use App\Models\NomorPendaftaranCounter;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class NomorPendaftaranService
{
    /**
     * Generate nomor pendaftaran berdasarkan konfigurasi jenis pendaftaran dan counter tahunan.
     */
    public function generate(int $tahunAjaranId, JenisPendaftaran $jenisPendaftaran): string
    {
        return DB::transaction(function () use ($tahunAjaranId, $jenisPendaftaran): string {
            $counter = NomorPendaftaranCounter::query()
                ->where('tahun_ajaran_id', $tahunAjaranId)
                ->where('jenis_pendaftaran_id', $jenisPendaftaran->id)
                ->lockForUpdate()
                ->first();

            if ($counter === null) {
                $counter = NomorPendaftaranCounter::create([
                    'tahun_ajaran_id' => $tahunAjaranId,
                    'jenis_pendaftaran_id' => $jenisPendaftaran->id,
                    'last_number' => 0,
                ]);

                $counter->refresh();
            }

            $nextNumber = $counter->last_number + 1;
            $counter->update(['last_number' => $nextNumber]);

            return $this->formatNumber($jenisPendaftaran, $nextNumber);
        });
    }

    /**
     * Format nomor sesuai konfigurasi dinamis pada jenis pendaftaran.
     */
    private function formatNumber(JenisPendaftaran $jenisPendaftaran, int $number): string
    {
        $prefix = trim((string) $jenisPendaftaran->prefix_kode);

        if ($prefix === '') {
            throw new RuntimeException('Prefix kode jenis pendaftaran belum dikonfigurasi.');
        }

        $paddingLength = max(0, (int) $jenisPendaftaran->padding_length);
        $paddingChar = (string) $jenisPendaftaran->padding_char;
        $paddingChar = $paddingChar !== '' ? $paddingChar[0] : '0';

        $serial = $paddingLength > 0
            ? str_pad((string) $number, $paddingLength, $paddingChar, STR_PAD_LEFT)
            : (string) $number;

        return $prefix.$serial;
    }
}
