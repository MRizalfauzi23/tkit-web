<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TahunAjaran extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'tanggal_mulai',
        'tanggal_selesai',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_mulai' => 'date',
            'tanggal_selesai' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function gelombangPpdbs(): HasMany
    {
        return $this->hasMany(GelombangPpdb::class);
    }

    public function biayas(): HasMany
    {
        return $this->hasMany(Biaya::class);
    }

    public function pendaftars(): HasMany
    {
        return $this->hasMany(Pendaftar::class);
    }

    public function nomorPendaftaranCounters(): HasMany
    {
        return $this->hasMany(NomorPendaftaranCounter::class);
    }

    public function eraportRaports(): HasMany
    {
        return $this->hasMany(EraportRaport::class);
    }
}


