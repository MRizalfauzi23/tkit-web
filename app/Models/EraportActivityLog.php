<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EraportActivityLog extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'eraport_raport_id',
        'actor_id',
        'action',
        'from_status',
        'to_status',
        'notes',
        'meta',
    ];

    protected function casts(): array
    {
        return [
            'meta' => 'array',
        ];
    }

    public function raport(): BelongsTo
    {
        return $this->belongsTo(EraportRaport::class, 'eraport_raport_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}



