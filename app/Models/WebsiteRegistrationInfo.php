<?php

namespace App\Models;

use App\Concerns\BelongsToCurrentTeam;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteRegistrationInfo extends Model
{
    use BelongsToCurrentTeam, HasFactory;

    protected $fillable = [
        'title',
        'subtitle',
        'point_1',
        'point_2',
        'point_3',
        'image_url',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'display_order' => 'integer',
        'is_active' => 'boolean',
    ];
}



