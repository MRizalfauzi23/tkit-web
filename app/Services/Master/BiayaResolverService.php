<?php

namespace App\Services\Master;

use App\Models\Biaya;
use App\Models\Pendaftar;

class BiayaResolverService
{
    /**
     * Resolve biaya aktif paling sesuai untuk pendaftar berdasarkan master biaya + kriteria.
     */
    public function resolveForPendaftar(Pendaftar $pendaftar, int $jenisPembayaranId): ?Biaya
    {
        $biayaList = Biaya::query()
            ->with(['biayaKriterias' => fn ($query) => $query->where('is_active', true)->orderBy('prioritas')])
            ->where('is_active', true)
            ->where('jenis_pembayaran_id', $jenisPembayaranId)
            ->where('tahun_ajaran_id', $pendaftar->tahun_ajaran_id)
            ->where(function ($query) use ($pendaftar): void {
                $query->whereNull('gelombang_ppdb_id')
                    ->orWhere('gelombang_ppdb_id', $pendaftar->gelombang_ppdb_id);
            })
            ->where(function ($query) use ($pendaftar): void {
                $query->whereNull('kelas_id')
                    ->orWhere('kelas_id', $pendaftar->kelas_id);
            })
            ->orderByDesc('id')
            ->get();

        $bestBiaya = null;
        $bestPriority = PHP_INT_MAX;

        foreach ($biayaList as $biaya) {
            foreach ($biaya->biayaKriterias as $rule) {
                if (! $this->isRuleMatch($pendaftar, $rule->asal_sekolah_tipe, $rule->is_sdm_almultazam)) {
                    continue;
                }

                if ($rule->prioritas < $bestPriority) {
                    $bestBiaya = $biaya;
                    $bestPriority = $rule->prioritas;
                }
            }
        }

        return $bestBiaya;
    }

    /**
     * Rule dengan nilai null dianggap wildcard.
     */
    private function isRuleMatch(Pendaftar $pendaftar, ?string $asalSekolahTipe, ?bool $isSdmAlmultazam): bool
    {
        if ($asalSekolahTipe !== null && $asalSekolahTipe !== $pendaftar->asal_sekolah_tipe) {
            return false;
        }

        if ($isSdmAlmultazam !== null && $isSdmAlmultazam !== $pendaftar->is_sdm_almultazam) {
            return false;
        }

        return true;
    }
}
