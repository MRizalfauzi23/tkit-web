<?php

namespace App\Http\Controllers\Api\V1\Notification;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Notification\RegisterFcmDeviceTokenRequest;
use App\Services\Notification\FcmDeviceTokenService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FcmDeviceTokenController extends ApiController
{
    public function __construct(private readonly FcmDeviceTokenService $tokenService) {}

    public function store(RegisterFcmDeviceTokenRequest $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 401);

        $token = $this->tokenService->register(
            $user,
            $request->validated(),
            $request->userAgent(),
        );

        return $this->successResponse('Token notifikasi berhasil disimpan.', [
            'id' => $token->id,
            'token' => $token->token,
            'last_seen_at' => optional($token->last_seen_at)->toIso8601String(),
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user === null, 401);

        $request->validate([
            'token' => ['nullable', 'string', 'max:255'],
        ]);

        $affected = $this->tokenService->revoke(
            $user,
            is_string($request->input('token')) ? $request->input('token') : null,
        );

        return $this->successResponse('Token notifikasi berhasil dinonaktifkan.', [
            'affected' => $affected,
        ]);
    }
}

