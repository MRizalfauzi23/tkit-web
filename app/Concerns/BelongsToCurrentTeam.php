<?php

namespace App\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

trait BelongsToCurrentTeam
{
    /**
     * Cache whether a model table contains team_id.
     *
     * @var array<string, bool>
     */
    protected static array $teamColumnPresenceCache = [];

    protected static function bootBelongsToCurrentTeam(): void
    {
        static::addGlobalScope('current_team', function (Builder $builder): void {
            $model = $builder->getModel();

            if (! static::hasTeamColumn($model)) {
                return;
            }

            $teamId = auth()->user()?->current_team_id;

            if (is_numeric($teamId)) {
                $builder->where($model->qualifyColumn('team_id'), (int) $teamId);
            }
        });

        static::creating(function (Model $model): void {
            if (! static::hasTeamColumn($model)) {
                return;
            }

            if ($model->getAttribute('team_id')) {
                return;
            }

            $teamId = auth()->user()?->current_team_id;

            if (is_numeric($teamId)) {
                $model->setAttribute('team_id', (int) $teamId);
            }
        });
    }

    public function scopeForCurrentTeam(Builder $query): Builder
    {
        return $query->withoutGlobalScope('current_team');
    }

    protected static function hasTeamColumn(Model $model): bool
    {
        $cacheKey = $model::class;

        if (! array_key_exists($cacheKey, static::$teamColumnPresenceCache)) {
            static::$teamColumnPresenceCache[$cacheKey] = Schema::hasColumn($model->getTable(), 'team_id');
        }

        return static::$teamColumnPresenceCache[$cacheKey];
    }
}
