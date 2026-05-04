<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Biaya extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'tahun_ajaran_id',
        'kelas_id',
        'gelombang_ppdb_id',
        'jenis_pembayaran_id',
        'nominal',
        'tanggal_mulai_berlaku',
        'tanggal_selesai_berlaku',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'nominal' => 'decimal:2',
            'tanggal_mulai_berlaku' => 'date',
            'tanggal_selesai_berlaku' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class);
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }

    public function gelombangPpdb(): BelongsTo
    {
        return $this->belongsTo(GelombangPpdb::class);
    }

    public function jenisPembayaran(): BelongsTo
    {
        return $this->belongsTo(JenisPembayaran::class);
    }

    public function pembayaranSeleksis(): HasMany
    {
        return $this->hasMany(PembayaranSeleksi::class);
    }

    public function biayaKriterias(): HasMany
    {
        return $this->hasMany(BiayaKriteria::class);
    }
}


