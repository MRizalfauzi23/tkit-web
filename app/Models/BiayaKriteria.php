<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BiayaKriteria extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'biaya_id',
        'asal_sekolah_tipe',
        'is_sdm_almultazam',
        'prioritas',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'is_sdm_almultazam' => 'boolean',
            'prioritas' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function biaya(): BelongsTo
    {
        return $this->belongsTo(Biaya::class);
    }
}


