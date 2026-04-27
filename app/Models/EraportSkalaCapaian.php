<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EraportSkalaCapaian extends Model
{
    use HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'min_nilai',
        'max_nilai',
        'urutan',
        'deskripsi',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'min_nilai' => 'integer',
            'max_nilai' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function raportDetails(): HasMany
    {
        return $this->hasMany(EraportRaportDetail::class);
    }
}
