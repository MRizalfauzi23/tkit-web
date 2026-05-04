<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AngketJawabanDraft extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'angket_pendaftar_session_id',
        'angket_pertanyaan_id',
        'jawaban_value',
        'jawaban_json',
        'followup_value',
        'answered_at',
    ];

    protected function casts(): array
    {
        return [
            'jawaban_json' => 'array',
            'answered_at' => 'datetime',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(AngketPendaftarSession::class, 'angket_pendaftar_session_id');
    }

    public function pertanyaan(): BelongsTo
    {
        return $this->belongsTo(AngketPertanyaan::class, 'angket_pertanyaan_id');
    }
}


