<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kelas extends Model
{
    use HasFactory;

    protected $table = 'kelas';

    protected $fillable = [
        'kode',
        'nama',
        'urutan',
        'kuota_pindahan',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'kuota_pindahan' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function biayas(): HasMany
    {
        return $this->hasMany(Biaya::class);
    }

    public function pendaftars(): HasMany
    {
        return $this->hasMany(Pendaftar::class);
    }

    public function eraportRaports(): HasMany
    {
        return $this->hasMany(EraportRaport::class);
    }
}
