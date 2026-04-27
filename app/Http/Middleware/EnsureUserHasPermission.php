<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasPermission
{
    /**
     * Ensure authenticated user has one of required permissions.
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if ($user === null) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Unauthenticated.',
                'data' => null,
                'meta' => [],
            ], 401);
        }

        if (
            (isset($user->role) && (string) $user->role === 'admin')
            || $user->hasRole('admin')
        ) {
            return $next($request);
        }

        if (count($permissions) === 0) {
            return $next($request);
        }

        $normalized = collect($permissions)
            ->flatMap(fn (string $permission) => explode('|', $permission))
            ->map(fn (string $permission) => trim($permission))
            ->filter()
            ->values();

        foreach ($normalized as $permission) {
            if ($user->hasPermission($permission)) {
                return $next($request);
            }
        }

        return new JsonResponse([
            'success' => false,
            'message' => 'Anda tidak memiliki akses untuk aksi ini.',
            'data' => null,
            'meta' => [],
        ], 403);
    }
}

