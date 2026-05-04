<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EraportRaportDetail extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'eraport_raport_id',
        'eraport_indikator_id',
        'eraport_skala_capaian_id',
        'nilai',
        'narasi',
        'urutan',
    ];

    protected function casts(): array
    {
        return [
            'nilai' => 'integer',
            'urutan' => 'integer',
        ];
    }

    public function raport(): BelongsTo
    {
        return $this->belongsTo(EraportRaport::class, 'eraport_raport_id');
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(EraportIndikator::class, 'eraport_indikator_id');
    }

    public function skalaCapaian(): BelongsTo
    {
        return $this->belongsTo(EraportSkalaCapaian::class, 'eraport_skala_capaian_id');
    }
}


