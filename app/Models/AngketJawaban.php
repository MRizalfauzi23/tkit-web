<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AngketJawaban extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'angket_pendaftar_session_id',
        'pendaftar_id',
        'angket_form_id',
        'angket_pertanyaan_id',
        'pertanyaan_kode',
        'pertanyaan_label',
        'tipe_pertanyaan',
        'is_required',
        'jawaban_value',
        'jawaban_json',
        'followup_value',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'jawaban_json' => 'array',
            'submitted_at' => 'datetime',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(AngketPendaftarSession::class, 'angket_pendaftar_session_id');
    }

    public function pendaftar(): BelongsTo
    {
        return $this->belongsTo(Pendaftar::class);
    }

    public function form(): BelongsTo
    {
        return $this->belongsTo(AngketForm::class, 'angket_form_id');
    }

    public function pertanyaan(): BelongsTo
    {
        return $this->belongsTo(AngketPertanyaan::class, 'angket_pertanyaan_id');
    }
}


