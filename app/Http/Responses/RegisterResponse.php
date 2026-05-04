<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\URL;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request): Response
    {
        $user = $request->user();
        $resolvedTeam = $request->attributes->get('resolved_team');
        $team = ($resolvedTeam && $user?->belongsToTeam($resolvedTeam))
            ? $resolvedTeam
            : ($user?->currentTeam ?? $user?->personalTeam());

        if (! $team) {
            abort(403);
        }

        $mode = (string) config('tenancy.mode', 'hybrid');
        $useSubdomain = in_array($mode, ['subdomain', 'hybrid'], true) && $resolvedTeam !== null;

        URL::defaults($useSubdomain
            ? ['team' => $team->slug]
            : ['current_team' => $team->slug, 'team' => $team->slug]);

        return $request->wantsJson()
            ? new JsonResponse(['two_factor' => false], 201)
            : redirect()->intended($useSubdomain
                ? Fortify::redirects('register')
                : "/{$team->slug}".Fortify::redirects('register'));
    }
}
