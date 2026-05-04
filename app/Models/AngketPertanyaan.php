<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AngketPertanyaan extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'angket_section_id',
        'kode',
        'label_pertanyaan',
        'tipe_pertanyaan',
        'is_required',
        'urutan',
        'opsi_jawaban',
        'placeholder',
        'help_text',
        'has_followup',
        'followup_label',
        'followup_input_type',
        'followup_required',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'urutan' => 'integer',
            'opsi_jawaban' => 'array',
            'has_followup' => 'boolean',
            'followup_required' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(AngketSection::class, 'angket_section_id');
    }

    public function draftJawabans(): HasMany
    {
        return $this->hasMany(AngketJawabanDraft::class, 'angket_pertanyaan_id');
    }

    public function jawabans(): HasMany
    {
        return $this->hasMany(AngketJawaban::class, 'angket_pertanyaan_id');
    }
}


