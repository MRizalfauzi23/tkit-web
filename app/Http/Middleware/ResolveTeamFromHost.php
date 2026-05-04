<?php

namespace App\Http\Middleware;

use App\Models\Team;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class ResolveTeamFromHost
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $mode = (string) config('tenancy.mode', 'hybrid');

        if (! in_array($mode, ['subdomain', 'hybrid'], true)) {
            return $next($request);
        }

        $team = $this->resolveTeam($request->getHost());

        if (! $team) {
            return $next($request);
        }

        $request->attributes->set('resolved_team', $team);

        $user = $request->user();
        if ($user && $user->belongsToTeam($team) && ! $user->isCurrentTeam($team)) {
            $user->switchTeam($team);
        }

        return $next($request);
    }

    protected function resolveTeam(string $host): ?Team
    {
        $host = Str::lower(trim($host));

        if ($host === '') {
            return null;
        }

        $fromDomain = Team::query()->where('domain', $host)->first();
        if ($fromDomain) {
            return $fromDomain;
        }

        $baseDomain = Str::lower(trim((string) config('tenancy.base_domain', '')));

        if ($baseDomain === '') {
            return null;
        }

        $suffix = '.'.$baseDomain;

        if (! Str::endsWith($host, $suffix)) {
            return null;
        }

        $subdomain = Str::before($host, $suffix);

        if ($subdomain === '' || Str::contains($subdomain, '.')) {
            return null;
        }

        return Team::query()->where('slug', $subdomain)->first();
    }
}

