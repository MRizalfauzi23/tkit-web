<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JenisPendaftaran extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'prefix_kode',
        'padding_length',
        'padding_char',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'padding_length' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function pendaftars(): HasMany
    {
        return $this->hasMany(Pendaftar::class);
    }

    public function nomorPendaftaranCounters(): HasMany
    {
        return $this->hasMany(NomorPendaftaranCounter::class);
    }
}


