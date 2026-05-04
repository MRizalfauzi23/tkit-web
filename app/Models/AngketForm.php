<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AngketForm extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'deskripsi',
        'versi',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'versi' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function sections(): HasMany
    {
        return $this->hasMany(AngketSection::class)->orderBy('urutan');
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(AngketPendaftarSession::class, 'angket_form_id');
    }

    public function jawabans(): HasMany
    {
        return $this->hasMany(AngketJawaban::class, 'angket_form_id');
    }
}


