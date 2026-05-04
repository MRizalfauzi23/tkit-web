<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class SetTeamUrlDefaults
{
    /**
     * Set the default URL parameters for team-based routes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $currentTeam = $request->user()?->currentTeam;

        if (! $currentTeam) {
            return $next($request);
        }

        $resolvedTeam = $request->attributes->get('resolved_team');
        $mode = (string) config('tenancy.mode', 'hybrid');
        $isHostTenantContext = in_array($mode, ['subdomain', 'hybrid'], true)
            && $resolvedTeam
            && $request->route('current_team') === null;

        if ($isHostTenantContext) {
            URL::defaults([
                'team' => $currentTeam->slug,
            ]);
        } else {
            URL::defaults([
                'current_team' => $currentTeam->slug,
                'team' => $currentTeam->slug,
            ]);
        }

        return $next($request);
    }
}
