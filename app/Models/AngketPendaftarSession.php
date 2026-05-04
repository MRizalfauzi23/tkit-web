<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AngketPendaftarSession extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'pendaftar_id',
        'angket_form_id',
        'status_angket',
        'started_at',
        'last_activity_at',
        'submitted_at',
        'is_locked',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'last_activity_at' => 'datetime',
            'submitted_at' => 'datetime',
            'is_locked' => 'boolean',
        ];
    }

    public function pendaftar(): BelongsTo
    {
        return $this->belongsTo(Pendaftar::class);
    }

    public function form(): BelongsTo
    {
        return $this->belongsTo(AngketForm::class, 'angket_form_id');
    }

    public function drafts(): HasMany
    {
        return $this->hasMany(AngketJawabanDraft::class, 'angket_pendaftar_session_id');
    }

    public function jawabans(): HasMany
    {
        return $this->hasMany(AngketJawaban::class, 'angket_pendaftar_session_id');
    }
}


