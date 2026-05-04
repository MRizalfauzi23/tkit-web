<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WebsiteGallery extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'image_url',
        'alt_text',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'display_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function getImageUrlAttribute(?string $value): ?string
    {
        if (!is_string($value) || $value === '') {
            return $value;
        }

        if (Str::startsWith($value, ['http://', 'https://', 'data:', '/storage/'])) {
            return $value;
        }

        return Storage::disk('public')->url($value);
    }
}


