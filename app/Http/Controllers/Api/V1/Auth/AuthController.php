<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Auth\LoginRequest;
use App\Http\Requests\Api\V1\Auth\RefreshTokenRequest;
use App\Services\Auth\AuthTokenService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Cookie;

class AuthController extends ApiController
{
    public function __construct(private readonly AuthTokenService $authTokenService) {}

    /**
     * Login API using username and password.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authTokenService->login(
            $request,
            $request->string('username')->toString(),
            $request->string('password')->toString(),
        );

        return $this->withAuthCookies(
            $this->successResponse('Login berhasil.', [
                'user' => $result['user'],
                'token_type' => 'Bearer',
                'access_token_expires_at' => $result['access_token_expires_at'],
                'refresh_token_expires_at' => $result['refresh_token_expires_at'],
            ]),
            $result['access_token'],
            $result['refresh_token'],
        );
    }

    /**
     * Refresh API access token.
     */
    public function refresh(RefreshTokenRequest $request): JsonResponse
    {
        $refreshToken = $this->authTokenService->extractRefreshToken($request);

        if ($refreshToken === null || $refreshToken === '') {
            return response()->json([
                'success' => false,
                'message' => 'Refresh token wajib dikirim.',
                'data' => null,
                'meta' => [],
            ], 422);
        }

        $result = $this->authTokenService->refresh($request, $refreshToken);

        return $this->withAuthCookies(
            $this->successResponse('Token berhasil diperbarui.', [
                'user' => $result['user'],
                'token_type' => 'Bearer',
                'access_token_expires_at' => $result['access_token_expires_at'],
                'refresh_token_expires_at' => $result['refresh_token_expires_at'],
            ]),
            $result['access_token'],
            $result['refresh_token'],
        );
    }

    /**
     * Logout API and revoke tokens.
     */
    public function logout(Request $request): JsonResponse
    {
        $refreshToken = $this->authTokenService->extractRefreshToken($request);

        $this->authTokenService->logout($request->user(), $refreshToken);

        return $this->clearAuthCookies(
            $this->successResponse('Logout berhasil.'),
        );
    }

    /**
     * Get authenticated user profile.
     */
    public function me(Request $request): JsonResponse
    {
        return $this->successResponse('Profil user berhasil diambil.', $request->user());
    }

    private function withAuthCookies(JsonResponse $response, string $accessToken, string $refreshToken): JsonResponse
    {
        $isSecure = app()->environment('production');

        $response->headers->setCookie(new Cookie(
            'access_token',
            $accessToken,
            now()->addMinutes($this->authTokenService->accessTokenCookieMinutes()),
            '/',
            null,
            $isSecure,
            true,
            false,
            Cookie::SAMESITE_LAX,
        ));

        $response->headers->setCookie(new Cookie(
            'refresh_token',
            $refreshToken,
            now()->addMinutes($this->authTokenService->refreshTokenCookieMinutes()),
            '/',
            null,
            $isSecure,
            true,
            false,
            Cookie::SAMESITE_LAX,
        ));

        return $response;
    }

    private function clearAuthCookies(JsonResponse $response): JsonResponse
    {
        $response->headers->clearCookie('access_token', '/');
        $response->headers->clearCookie('refresh_token', '/');

        return $response;
    }
}
