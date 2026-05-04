<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\URL;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class TwoFactorLoginResponse implements TwoFactorLoginResponseContract
{
    public function toResponse($request): Response
    {
        $user = $request->user();

        if (($user?->role ?? null) === 'pendaftar') {
            return $request->wantsJson()
                ? new JsonResponse(['two_factor' => false], 200)
                : redirect()->intended('/user/dashboard');
        }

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
            ? new JsonResponse(['two_factor' => false], 200)
            : redirect()->intended($useSubdomain
                ? Fortify::redirects('login')
                : "/{$team->slug}".Fortify::redirects('login'));
    }
}
