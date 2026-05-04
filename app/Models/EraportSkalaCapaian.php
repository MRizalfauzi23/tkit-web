<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EraportSkalaCapaian extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'nilai',
        'min_nilai',
        'max_nilai',
        'deskripsi',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'nilai' => 'integer',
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


