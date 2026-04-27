<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MidtransSettingController extends ApiController
{
    public function __construct(private readonly SystemSettingService $systemSettingService) {}

    /**
     * Show Midtrans settings for admin UI.
     */
    public function show(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return $this->successResponse('Setting Midtrans berhasil diambil.', [
            ...$this->systemSettingService->getMidtransSettingsForAdmin(),
            'notification_url' => url('/api/v1/ppdb/payments/midtrans/notification'),
        ]);
    }

    /**
     * Update Midtrans settings from admin UI.
     */
    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'is_production' => ['required', 'boolean'],
            'merchant_id' => ['nullable', 'string', 'max:120'],
            'snap_url' => ['nullable', 'url', 'max:255'],
            'server_key' => ['nullable', 'string', 'max:255'],
            'client_key' => ['nullable', 'string', 'max:255'],
        ]);

        $this->systemSettingService->updateMidtransSettings($validated);

        return $this->successResponse('Setting Midtrans berhasil diperbarui.', [
            ...$this->systemSettingService->getMidtransSettingsForAdmin(),
            'notification_url' => url('/api/v1/ppdb/payments/midtrans/notification'),
        ]);
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_if(($request->user()?->role ?? null) === 'pendaftar', 403);
    }
}
