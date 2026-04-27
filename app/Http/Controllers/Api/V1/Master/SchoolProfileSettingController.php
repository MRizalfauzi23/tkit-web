<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SchoolProfileSettingController extends ApiController
{
    public function __construct(private readonly SystemSettingService $systemSettingService) {}

    /**
     * Show school profile settings for admin UI.
     */
    public function show(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return $this->successResponse(
            'Data sekolah berhasil diambil.',
            $this->systemSettingService->getSchoolProfileSettings(),
        );
    }

    /**
     * Update school profile settings from admin UI.
     */
    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'school_name' => ['nullable', 'string', 'max:120'],
            'school_short_name' => ['nullable', 'string', 'max:80'],
            'app_name' => ['nullable', 'string', 'max:120'],
            'principal_name' => ['nullable', 'string', 'max:120'],
            'address' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:12'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:120'],
            'school_header_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'district_logo_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'school_logo_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'stamp_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_school_header' => ['nullable', 'boolean'],
            'remove_district_logo' => ['nullable', 'boolean'],
            'remove_school_logo' => ['nullable', 'boolean'],
            'remove_stamp' => ['nullable', 'boolean'],
        ]);

        $payload = $validated;
        unset(
            $payload['school_header_file'],
            $payload['district_logo_file'],
            $payload['school_logo_file'],
            $payload['stamp_file'],
            $payload['remove_school_header'],
            $payload['remove_district_logo'],
            $payload['remove_school_logo'],
            $payload['remove_stamp'],
        );

        $existing = $this->systemSettingService->getSchoolProfileSettings();

        $this->handleAsset(
            request: $request,
            payload: $payload,
            fileInput: 'school_header_file',
            removeInput: 'remove_school_header',
            settingKey: 'school_header_url',
            existingUrl: $existing['school_header_url'] ?? null,
            storageDir: 'school-profile/headers',
        );

        $this->handleAsset(
            request: $request,
            payload: $payload,
            fileInput: 'district_logo_file',
            removeInput: 'remove_district_logo',
            settingKey: 'district_logo_url',
            existingUrl: $existing['district_logo_url'] ?? null,
            storageDir: 'school-profile/district-logos',
        );

        $this->handleAsset(
            request: $request,
            payload: $payload,
            fileInput: 'school_logo_file',
            removeInput: 'remove_school_logo',
            settingKey: 'school_logo_url',
            existingUrl: $existing['school_logo_url'] ?? null,
            storageDir: 'school-profile/school-logos',
        );

        $this->handleAsset(
            request: $request,
            payload: $payload,
            fileInput: 'stamp_file',
            removeInput: 'remove_stamp',
            settingKey: 'stamp_url',
            existingUrl: $existing['stamp_url'] ?? null,
            storageDir: 'school-profile/stamps',
        );

        $this->systemSettingService->updateSchoolProfileSettings($payload);

        return $this->successResponse(
            'Data sekolah berhasil diperbarui.',
            $this->systemSettingService->getSchoolProfileSettings(),
        );
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_if(($request->user()?->role ?? null) === 'pendaftar', 403);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function handleAsset(
        Request $request,
        array &$payload,
        string $fileInput,
        string $removeInput,
        string $settingKey,
        ?string $existingUrl,
        string $storageDir,
    ): void {
        if ($request->hasFile($fileInput)) {
            $storedPath = $request->file($fileInput)->store($storageDir, 'public');
            $payload[$settingKey] = Storage::disk('public')->url($storedPath);
            $this->deletePreviousAssetIfManaged($existingUrl);

            return;
        }

        if ((bool) $request->boolean($removeInput)) {
            $payload[$settingKey] = null;
            $this->deletePreviousAssetIfManaged($existingUrl);
        }
    }

    private function deletePreviousAssetIfManaged(?string $assetUrl): void
    {
        if (! is_string($assetUrl) || trim($assetUrl) === '') {
            return;
        }

        $path = parse_url($assetUrl, PHP_URL_PATH);
        if (! is_string($path) || ! Str::startsWith($path, '/storage/school-profile/')) {
            return;
        }

        $relativePath = Str::after($path, '/storage/');
        if ($relativePath !== '') {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
