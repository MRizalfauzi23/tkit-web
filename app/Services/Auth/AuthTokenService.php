<?php

namespace App\Services\Auth;

use App\Models\ApiRefreshToken;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthTokenService
{
    /**
     * Login using username and password, enforce single-device access.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function login(Request $request, string $username, string $password): array
    {
        $user = User::query()->where('username', $username)->first();

        if ($user === null || ! Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'username' => ['Username atau password tidak valid.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'username' => ['Akun tidak aktif. Hubungi admin.'],
            ]);
        }

        // One account = one active device. Invalidate all previous sessions/tokens.
        $user->tokens()->delete();
        $user->refreshTokens()->whereNull('revoked_at')->update(['revoked_at' => now()]);

        $accessExpiresAt = now()->addMinutes((int) config('sanctum.expiration', 30));
        $accessToken = $user->createToken('api', ['*'], $accessExpiresAt);

        [$plainRefreshToken, $refreshTokenModel] = $this->createRefreshToken($user, $request);

        return [
            'user' => $user->only(['id', 'name', 'username', 'role']),
            'access_token' => $accessToken->plainTextToken,
            'access_token_expires_at' => $accessExpiresAt,
            'refresh_token' => $plainRefreshToken,
            'refresh_token_expires_at' => $refreshTokenModel->expires_at,
        ];
    }

    /**
     * Refresh access token using refresh token rotation.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function refresh(Request $request, string $refreshToken): array
    {
        $refreshTokenHash = hash('sha256', $refreshToken);

        $tokenModel = ApiRefreshToken::query()
            ->where('token_hash', $refreshTokenHash)
            ->whereNull('revoked_at')
            ->first();

        if ($tokenModel === null || $tokenModel->expires_at->isPast()) {
            throw ValidationException::withMessages([
                'refresh_token' => ['Refresh token tidak valid atau sudah kedaluwarsa.'],
            ]);
        }

        $user = $tokenModel->user;

        // Rotate refresh token and access token.
        $user->tokens()->delete();
        $tokenModel->update([
            'last_used_at' => now(),
            'revoked_at' => now(),
        ]);

        $accessExpiresAt = now()->addMinutes((int) config('sanctum.expiration', 30));
        $accessToken = $user->createToken('api', ['*'], $accessExpiresAt);
        [$plainRefreshToken, $newRefreshTokenModel] = $this->createRefreshToken($user, $request);

        return [
            'user' => $user->only(['id', 'name', 'username', 'role']),
            'access_token' => $accessToken->plainTextToken,
            'access_token_expires_at' => $accessExpiresAt,
            'refresh_token' => $plainRefreshToken,
            'refresh_token_expires_at' => $newRefreshTokenModel->expires_at,
        ];
    }

    /**
     * Logout current user and revoke tokens.
     */
    public function logout(User $user, ?string $refreshToken = null): void
    {
        $user->tokens()->delete();

        if ($refreshToken !== null && $refreshToken !== '') {
            $refreshTokenHash = hash('sha256', $refreshToken);
            $user->refreshTokens()
                ->where('token_hash', $refreshTokenHash)
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);
        } else {
            $user->refreshTokens()
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);
        }
    }

    /**
     * Create refresh token record.
     *
     * @return array{0: string, 1: ApiRefreshToken}
     */
    private function createRefreshToken(User $user, Request $request): array
    {
        $plainToken = Str::random(80);
        $expiresAt = now()->addDays((int) env('SANCTUM_REFRESH_TOKEN_EXPIRES_DAYS', 14));

        $model = ApiRefreshToken::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $plainToken),
            'device_name' => (string) $request->header('X-Device-Name', 'unknown-device'),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'expires_at' => $expiresAt,
        ]);

        return [$plainToken, $model];
    }

    /**
     * Read refresh token from request input/header/cookie.
     */
    public function extractRefreshToken(Request $request): ?string
    {
        return $request->input('refresh_token')
            ?? $request->header('X-Refresh-Token')
            ?? $request->cookie('refresh_token');
    }

    /**
     * Build cookie minutes helper.
     */
    public function accessTokenCookieMinutes(): int
    {
        return (int) config('sanctum.expiration', 30);
    }

    public function refreshTokenCookieMinutes(): int
    {
        return (int) env('SANCTUM_REFRESH_TOKEN_EXPIRES_DAYS', 14) * 24 * 60;
    }
}
