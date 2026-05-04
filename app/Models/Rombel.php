<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Rombel extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'kelas_id',
        'kode',
        'nama',
        'urutan',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'kelas_id' => 'integer',
            'urutan' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class);
    }
}



