<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WebsiteSettingController extends ApiController
{
    public function __construct(private readonly SystemSettingService $systemSettingService) {}

    public function show(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return $this->successResponse(
            'Setting website berhasil diambil.',
            $this->systemSettingService->getWebsiteSettings(),
        );
    }

    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'short_name' => ['nullable', 'string', 'max:120'],
            'full_name' => ['nullable', 'string', 'max:160'],
            'logo_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'hero_background_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_hero_background' => ['nullable', 'boolean'],
        ]);

        $payload = $validated;
        unset(
            $payload['logo_file'],
            $payload['hero_background_file'],
            $payload['remove_logo'],
            $payload['remove_hero_background'],
        );

        $previous = $this->systemSettingService->getWebsiteSettings();

        if ($request->hasFile('logo_file')) {
            $storedPath = $request->file('logo_file')->store('website/settings/logo', 'public');
            $payload['logo_url'] = Storage::disk('public')->url($storedPath);
            $this->deletePreviousAssetIfManaged($previous['logo_url'] ?? null);
        } elseif ($request->boolean('remove_logo')) {
            $payload['logo_url'] = null;
            $this->deletePreviousAssetIfManaged($previous['logo_url'] ?? null);
        }

        if ($request->hasFile('hero_background_file')) {
            $storedPath = $request->file('hero_background_file')->store('website/settings/hero', 'public');
            $payload['hero_background_url'] = Storage::disk('public')->url($storedPath);
            $this->deletePreviousAssetIfManaged($previous['hero_background_url'] ?? null);
        } elseif ($request->boolean('remove_hero_background')) {
            $payload['hero_background_url'] = null;
            $this->deletePreviousAssetIfManaged($previous['hero_background_url'] ?? null);
        }

        $this->systemSettingService->updateWebsiteSettings($payload);

        return $this->successResponse(
            'Setting website berhasil diperbarui.',
            $this->systemSettingService->getWebsiteSettings(),
        );
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_if(($request->user()?->role ?? null) === 'pendaftar', 403);
    }

    private function deletePreviousAssetIfManaged(?string $assetUrl): void
    {
        if (! is_string($assetUrl) || trim($assetUrl) === '') {
            return;
        }

        $path = parse_url($assetUrl, PHP_URL_PATH);
        if (! is_string($path) || ! Str::startsWith($path, '/storage/website/settings/')) {
            return;
        }

        $relativePath = Str::after($path, '/storage/');
        if ($relativePath !== '') {
            Storage::disk('public')->delete($relativePath);
        }
    }
}

