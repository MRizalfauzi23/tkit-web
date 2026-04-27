<?php

namespace App\Services\Notification;

use App\Services\SystemSettingService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class FcmHttpService
{
    private const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';

    public function __construct(
        private readonly FcmDeviceTokenService $tokenService,
        private readonly SystemSettingService $systemSettingService,
    ) {}

    /**
     * @param array<string, string> $notification
     * @param array<string, scalar|null> $data
     * @return array{success: bool, invalid_token: bool, response: array<string, mixed>|null, error: string|null}
     */
    public function sendToToken(string $token, array $notification, array $data = []): array
    {
        $token = trim($token);
        if ($token === '') {
            return [
                'success' => false,
                'invalid_token' => true,
                'response' => null,
                'error' => 'Token FCM kosong.',
            ];
        }

        if (! $this->isEnabled()) {
            return [
                'success' => false,
                'invalid_token' => false,
                'response' => null,
                'error' => 'Konfigurasi FCM belum lengkap.',
            ];
        }

        $payload = [
            'message' => [
                'token' => $token,
                'notification' => [
                    'title' => (string) ($notification['title'] ?? ''),
                    'body' => (string) ($notification['body'] ?? ''),
                ],
                'data' => $this->normalizeDataPayload($data),
            ],
        ];

        $response = Http::withToken($this->getAccessToken())
            ->timeout(12)
            ->post($this->fcmSendUrl(), $payload);

        if ($response->successful()) {
            return [
                'success' => true,
                'invalid_token' => false,
                'response' => $response->json(),
                'error' => null,
            ];
        }

        $json = $response->json();
        $invalidToken = $this->isInvalidTokenResponse($json);

        if ($invalidToken) {
            $this->tokenService->revokeByRawToken($token);
        }

        return [
            'success' => false,
            'invalid_token' => $invalidToken,
            'response' => is_array($json) ? $json : null,
            'error' => $response->json('error.message') ?? 'Gagal mengirim push notifikasi.',
        ];
    }

    public function isEnabled(): bool
    {
        $settings = $this->systemSettingService->getFcmSettings();
        $config = $this->firebaseConfig();

        return (bool) ($settings['enabled'] ?? false)
            && is_string($config['project_id'] ?? null)
            && trim((string) $config['project_id']) !== ''
            && is_string($config['client_email'] ?? null)
            && trim((string) $config['client_email']) !== ''
            && is_string($config['private_key'] ?? null)
            && trim((string) $config['private_key']) !== '';
    }

    private function firebaseConfig(): array
    {
        $fcmSettings = $this->systemSettingService->getFcmSettings();

        return [
            'project_id' => trim((string) ($fcmSettings['project_id'] ?? '')),
            'client_email' => trim((string) ($fcmSettings['client_email'] ?? '')),
            'private_key' => trim((string) ($fcmSettings['private_key'] ?? '')),
        ];
    }

    private function fcmSendUrl(): string
    {
        $config = $this->firebaseConfig();
        $projectId = $config['project_id'] ?? '';

        return sprintf('https://fcm.googleapis.com/v1/projects/%s/messages:send', $projectId);
    }

    private function getAccessToken(): string
    {
        $config = $this->firebaseConfig();
        $cacheKey = 'fcm_google_access_token_'.md5(($config['client_email'] ?? '').'|'.($config['project_id'] ?? ''));
        $cached = Cache::get($cacheKey);

        if (is_array($cached)) {
            $token = (string) ($cached['token'] ?? '');
            $expiresAt = (int) ($cached['expires_at'] ?? 0);
            if ($token !== '' && $expiresAt > now()->addMinute()->timestamp) {
                return $token;
            }
        }

        $assertion = $this->createJwtAssertion(
            (string) ($config['client_email'] ?? ''),
            (string) ($config['private_key'] ?? ''),
        );

        $response = Http::asForm()
            ->timeout(12)
            ->post(self::OAUTH_TOKEN_URL, [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $assertion,
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Gagal mengambil access token Google untuk FCM.');
        }

        $accessToken = (string) $response->json('access_token');
        $expiresIn = (int) $response->json('expires_in', 3600);

        if ($accessToken === '') {
            throw new RuntimeException('Access token FCM kosong.');
        }

        Cache::put($cacheKey, [
            'token' => $accessToken,
            'expires_at' => now()->addSeconds(max(60, $expiresIn - 60))->timestamp,
        ], now()->addSeconds(max(60, $expiresIn - 30)));

        return $accessToken;
    }

    private function createJwtAssertion(string $clientEmail, string $privateKey): string
    {
        $normalizedPrivateKey = $this->normalizePrivateKey($privateKey);

        if ($clientEmail === '' || $normalizedPrivateKey === '') {
            throw new RuntimeException('Kredensial Firebase service account belum lengkap.');
        }

        $now = now()->timestamp;
        $header = $this->base64UrlEncode(json_encode([
            'alg' => 'RS256',
            'typ' => 'JWT',
        ], JSON_THROW_ON_ERROR));

        $claims = $this->base64UrlEncode(json_encode([
            'iss' => $clientEmail,
            'sub' => $clientEmail,
            'aud' => self::OAUTH_TOKEN_URL,
            'iat' => $now,
            'exp' => $now + 3600,
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
        ], JSON_THROW_ON_ERROR));

        $unsignedToken = "{$header}.{$claims}";
        $signature = '';

        $privateKeyResource = openssl_pkey_get_private($normalizedPrivateKey);
        if ($privateKeyResource === false) {
            throw new RuntimeException('Private key Firebase tidak valid. Pastikan format key benar (BEGIN/END PRIVATE KEY).');
        }

        $signResult = openssl_sign($unsignedToken, $signature, $privateKeyResource, OPENSSL_ALGO_SHA256);
        if (is_object($privateKeyResource)) {
            openssl_free_key($privateKeyResource);
        }

        if ($signResult !== true) {
            throw new RuntimeException('Gagal menandatangani JWT untuk FCM.');
        }

        return "{$unsignedToken}.{$this->base64UrlEncode($signature)}";
    }

    private function normalizePrivateKey(string $privateKey): string
    {
        $value = trim($privateKey);
        if ($value === '') {
            return '';
        }

        // Support when a full service account JSON is pasted into private key field.
        if (Str::startsWith($value, '{') && Str::endsWith($value, '}')) {
            $decoded = json_decode($value, true);
            if (is_array($decoded) && is_string($decoded['private_key'] ?? null)) {
                $value = trim((string) $decoded['private_key']);
            }
        }

        // Strip accidental wrapping quotes.
        if (
            (Str::startsWith($value, '"') && Str::endsWith($value, '"'))
            || (Str::startsWith($value, "'") && Str::endsWith($value, "'"))
        ) {
            $value = substr($value, 1, -1);
        }

        $value = str_replace("\r\n", "\n", $value);
        $value = str_replace("\\n", "\n", $value);

        return trim($value);
    }

    /**
     * @param array<string, scalar|null> $data
     * @return array<string, string>
     */
    private function normalizeDataPayload(array $data): array
    {
        $result = [];

        foreach ($data as $key => $value) {
            $normalizedKey = trim((string) $key);
            if ($normalizedKey === '') {
                continue;
            }

            if ($value === null) {
                continue;
            }

            $result[$normalizedKey] = is_scalar($value) ? (string) $value : json_encode($value);
        }

        return $result;
    }

    private function isInvalidTokenResponse(mixed $json): bool
    {
        if (! is_array($json)) {
            return false;
        }

        $status = strtoupper((string) data_get($json, 'error.status', ''));
        if (in_array($status, ['UNREGISTERED', 'NOT_FOUND'], true)) {
            return true;
        }

        $message = strtoupper((string) data_get($json, 'error.message', ''));

        return Str::contains($message, [
            'REGISTRATION TOKEN IS NOT A VALID FCM REGISTRATION TOKEN',
            'UNREGISTERED',
            'INVALID REGISTRATION TOKEN',
        ]);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
