<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\Notification\FcmDeviceTokenService;
use App\Services\Notification\FcmHttpService;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FcmSettingController extends ApiController
{
    public function __construct(
        private readonly SystemSettingService $systemSettingService,
        private readonly FcmDeviceTokenService $tokenService,
        private readonly FcmHttpService $fcmHttpService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return $this->successResponse(
            'Setting FCM berhasil diambil.',
            $this->systemSettingService->getFcmSettingsForAdmin(),
        );
    }

    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'project_id' => ['nullable', 'string', 'max:120'],
            'client_email' => ['nullable', 'email', 'max:190'],
            'private_key' => ['nullable', 'string'],
            'service_account_json' => ['nullable', 'string'],
            'service_account_path' => ['nullable', 'string', 'max:255'],
            'api_key' => ['nullable', 'string', 'max:255'],
            'auth_domain' => ['nullable', 'string', 'max:255'],
            'messaging_sender_id' => ['nullable', 'string', 'max:120'],
            'app_id' => ['nullable', 'string', 'max:255'],
            'vapid_public_key' => ['nullable', 'string', 'max:255'],
        ]);

        $this->systemSettingService->updateFcmSettings($validated);

        return $this->successResponse(
            'Setting FCM berhasil diperbarui.',
            $this->systemSettingService->getFcmSettingsForAdmin(),
        );
    }

    public function sendTest(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $user = $request->user();
        abort_if($user === null, 401);

        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:120'],
            'body' => ['nullable', 'string', 'max:255'],
            'url' => ['nullable', 'string', 'max:255'],
        ]);

        $tokens = $this->tokenService->activeTokensForUsers([(int) $user->id]);
        if ($tokens->isEmpty()) {
            return $this->successResponse('Token perangkat belum tersedia. Buka dashboard user ini dari browser target lalu izinkan notifikasi.', [
                'total_tokens' => 0,
                'success_count' => 0,
                'failed_count' => 0,
                'errors' => [],
            ]);
        }

        $title = trim((string) ($validated['title'] ?? ''));
        $body = trim((string) ($validated['body'] ?? ''));
        $url = trim((string) ($validated['url'] ?? ''));

        $title = $title !== '' ? $title : 'Tes Push Notifikasi';
        $body = $body !== '' ? $body : 'FCM berhasil tersambung ke perangkat Anda.';
        $url = $url !== '' ? $url : '/user/dashboard';

        $successCount = 0;
        $failedCount = 0;
        $errors = [];

        foreach ($tokens as $token) {
            $result = $this->fcmHttpService->sendToToken(
                (string) $token,
                [
                    'title' => $title,
                    'body' => $body,
                ],
                [
                    'url' => $url,
                    'type' => 'fcm_test',
                    'sent_at' => now()->toIso8601String(),
                ],
            );

            if ($result['success']) {
                $successCount++;
                continue;
            }

            $failedCount++;
            $errors[] = [
                'token' => mb_substr((string) $token, 0, 18).'...',
                'message' => (string) ($result['error'] ?? 'Gagal kirim notifikasi.'),
                'invalid_token' => (bool) ($result['invalid_token'] ?? false),
            ];
        }

        return $this->successResponse('Pengiriman test notifikasi selesai.', [
            'total_tokens' => $tokens->count(),
            'success_count' => $successCount,
            'failed_count' => $failedCount,
            'errors' => array_slice($errors, 0, 5),
        ]);
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_if(($request->user()?->role ?? null) === 'pendaftar', 403);
    }
}
