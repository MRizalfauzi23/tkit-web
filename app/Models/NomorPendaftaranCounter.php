<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NomorPendaftaranCounter extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'tahun_ajaran_id',
        'jenis_pendaftaran_id',
        'last_number',
    ];

    protected function casts(): array
    {
        return [
            'last_number' => 'integer',
        ];
    }

    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class);
    }

    public function jenisPendaftaran(): BelongsTo
    {
        return $this->belongsTo(JenisPendaftaran::class);
    }
}


