<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EraportIndikator extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'eraport_aspek_id',
        'kode',
        'kelompok',
        'semester',
        'urutan',
        'urutan_cetak',
        'indikator',
        'kategori',
        'sub_tahap',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'semester' => 'integer',
            'urutan_cetak' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function aspek(): BelongsTo
    {
        return $this->belongsTo(EraportAspek::class, 'eraport_aspek_id');
    }

    public function raportDetails(): HasMany
    {
        return $this->hasMany(EraportRaportDetail::class);
    }

    public function observasis(): HasMany
    {
        return $this->hasMany(EraportObservasi::class);
    }
}


