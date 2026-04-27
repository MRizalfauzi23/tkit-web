<?php

namespace App\Http\Controllers\Api\V1\Master;

use App\Http\Controllers\Api\V1\ApiController;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class EraportSettingController extends ApiController
{
    public function __construct(private readonly SystemSettingService $systemSettingService) {}

    /**
     * Show E-Raport print settings for admin UI.
     */
    public function show(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        return $this->successResponse(
            'Setting E-Raport berhasil diambil.',
            $this->systemSettingService->getEraportPrintSettings(),
        );
    }

    /**
     * Update E-Raport print settings from admin UI.
     */
    public function update(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'paper_size' => ['required', Rule::in(['A4', 'F4', 'LETTER', 'LEGAL'])],
            'orientation' => ['required', Rule::in(['portrait', 'landscape'])],
            'margin_mm' => ['required', 'integer', 'between:5,25'],
            'default_print_format' => ['required', Rule::in(['matriks', 'naratif', 'hybrid'])],
            'print_theme' => ['required', Rule::in(['classic', 'sky'])],
            'show_logo' => ['required', 'boolean'],
            'logo_file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
            'header_title' => ['nullable', 'string', 'max:120'],
            'header_subtitle' => ['nullable', 'string', 'max:120'],
            'narrative_title' => ['nullable', 'string', 'max:120'],
            'show_page_number' => ['required', 'boolean'],
        ]);

        $payload = $validated;
        unset($payload['logo_file']);

        $previousLogoUrl = $this->systemSettingService->getEraportPrintSettings()['logo_url'] ?? null;
        $removeLogo = (bool) ($payload['remove_logo'] ?? false);
        unset($payload['remove_logo']);

        if ($request->hasFile('logo_file')) {
            $storedPath = $request->file('logo_file')->store('eraport/logos', 'public');
            $payload['logo_url'] = Storage::disk('public')->url($storedPath);
            $this->deletePreviousLogoIfManaged($previousLogoUrl);
        } elseif ($removeLogo) {
            $payload['logo_url'] = null;
            $this->deletePreviousLogoIfManaged($previousLogoUrl);
        }

        $this->systemSettingService->updateEraportPrintSettings($payload);

        return $this->successResponse(
            'Setting E-Raport berhasil diperbarui.',
            $this->systemSettingService->getEraportPrintSettings(),
        );
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_if(($request->user()?->role ?? null) === 'pendaftar', 403);
    }

    private function deletePreviousLogoIfManaged(?string $logoUrl): void
    {
        if (! is_string($logoUrl) || trim($logoUrl) === '') {
            return;
        }

        $path = parse_url($logoUrl, PHP_URL_PATH);
        if (! is_string($path) || ! Str::startsWith($path, '/storage/eraport/logos/')) {
            return;
        }

        $relativePath = Str::after($path, '/storage/');
        if ($relativePath !== '') {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
