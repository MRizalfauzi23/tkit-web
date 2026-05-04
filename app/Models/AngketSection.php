<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AngketSection extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'angket_form_id',
        'kode',
        'nama',
        'urutan',
        'is_active',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function form(): BelongsTo
    {
        return $this->belongsTo(AngketForm::class, 'angket_form_id');
    }

    public function pertanyaans(): HasMany
    {
        return $this->hasMany(AngketPertanyaan::class)->orderBy('urutan');
    }
}


