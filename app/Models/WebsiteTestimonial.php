<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WebsiteTestimonial extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'name',
        'role',
        'quote',
        'image_url',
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


