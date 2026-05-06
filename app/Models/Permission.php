<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'header',
        'header_order',
        'menu',
        'menu_order',
        'submenu',
        'submenu_order',
        'page_name',
        'page_order',
        'icon',
        'name',
        'slug',
        'url',
        'order_after_id',
        'max',
        'newtab',
        'sidebar',
        'status',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'max' => 'integer',
            'header_order' => 'integer',
            'menu_order' => 'integer',
            'submenu_order' => 'integer',
            'page_order' => 'integer',
            'order_after_id' => 'integer',
            'newtab' => 'boolean',
            'sidebar' => 'boolean',
            'status' => 'boolean',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }

    public function orderAfterPermission(): BelongsTo
    {
        return $this->belongsTo(self::class, 'order_after_id');
    }
}
