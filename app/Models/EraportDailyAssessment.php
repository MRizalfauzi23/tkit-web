<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EraportDailyAssessment extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'team_id',
        'pendaftar_id',
        'eraport_indikator_id',
        'guru_id',
        'tanggal_penilaian',
        'nilai',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_penilaian' => 'date',
            'nilai' => 'integer',
        ];
    }

    public function pendaftar(): BelongsTo
    {
        return $this->belongsTo(Pendaftar::class);
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(EraportIndikator::class, 'eraport_indikator_id');
    }

    public function guru(): BelongsTo
    {
        return $this->belongsTo(User::class, 'guru_id');
    }
}

