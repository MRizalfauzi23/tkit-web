<?php

namespace App\Http\Middleware;

use App\Models\ApiRefreshToken;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\TransientToken;
use Symfony\Component\HttpFoundation\Response;

class EnsureTokenIsNotIdle
{
    /**
     * Auto logout if user has no activity beyond idle timeout window.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return $next($request);
        }

        $token = $user->currentAccessToken();

        if ($token === null) {
            return $next($request);
        }

        // Stateful Sanctum auth (session/web) uses TransientToken without timestamps.
        if ($token instanceof TransientToken) {
            return $next($request);
        }

        $idleMinutes = (int) env('SANCTUM_IDLE_TIMEOUT_MINUTES', 30);
        $lastActivity = $token->last_used_at ?? $token->created_at;

        if ($lastActivity instanceof Carbon && $lastActivity->lt(now()->subMinutes($idleMinutes))) {
            $token->delete();
            ApiRefreshToken::query()
                ->where('user_id', $user->id)
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);

            $response = new JsonResponse([
                'success' => false,
                'message' => 'Sesi berakhir karena tidak ada aktivitas. Silakan login ulang.',
                'data' => null,
                'meta' => [],
            ], 401);

            $response->headers->clearCookie('access_token', '/');
            $response->headers->clearCookie('refresh_token', '/');

            return $response;
        }

        return $next($request);
    }
}
