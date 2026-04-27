<?php

namespace App\Services;

use App\Models\SystemSetting;

class SystemSettingService
{
    /**
     * Resolve Midtrans settings with DB override and ENV fallback.
     *
     * @return array{
     *     is_production: bool,
     *     server_key: string,
     *     client_key: string,
     *     merchant_id: string|null,
     *     snap_url: string|null
     * }
     */
    public function getMidtransSettings(): array
    {
        $isProductionRaw = $this->get('midtrans.is_production');
        $serverKeyRaw = $this->get('midtrans.server_key');
        $clientKeyRaw = $this->get('midtrans.client_key');
        $merchantIdRaw = $this->get('midtrans.merchant_id');
        $snapUrlRaw = $this->get('midtrans.snap_url');

        $isProduction = $isProductionRaw !== null
            ? filter_var($isProductionRaw, FILTER_VALIDATE_BOOL)
            : (bool) config('services.midtrans.is_production', false);

        $serverKey = $serverKeyRaw ?? (string) config('services.midtrans.server_key', '');
        $clientKey = $clientKeyRaw ?? (string) config('services.midtrans.client_key', '');
        $merchantId = $merchantIdRaw ?? (string) config('services.midtrans.merchant_id', '');
        $snapUrl = $snapUrlRaw ?? (string) config('services.midtrans.snap_url', '');

        return [
            'is_production' => (bool) $isProduction,
            'server_key' => trim($serverKey),
            'client_key' => trim($clientKey),
            'merchant_id' => trim($merchantId) !== '' ? trim($merchantId) : null,
            'snap_url' => trim($snapUrl) !== '' ? trim($snapUrl) : null,
        ];
    }

    /**
     * Return Midtrans settings for admin UI (masked secret values).
     *
     * @return array{
     *     is_production: bool,
     *     merchant_id: string|null,
     *     snap_url: string|null,
     *     server_key: string|null,
     *     client_key: string|null,
     *     is_server_key_configured: bool,
     *     is_client_key_configured: bool
     * }
     */
    public function getMidtransSettingsForAdmin(): array
    {
        $resolved = $this->getMidtransSettings();
        $serverKey = $resolved['server_key'];
        $clientKey = $resolved['client_key'];

        return [
            'is_production' => $resolved['is_production'],
            'merchant_id' => $resolved['merchant_id'],
            'snap_url' => $resolved['snap_url'],
            'server_key' => trim($serverKey) !== '' ? $serverKey : null,
            'client_key' => trim($clientKey) !== '' ? $clientKey : null,
            'is_server_key_configured' => trim($serverKey) !== '',
            'is_client_key_configured' => trim($clientKey) !== '',
        ];
    }

    /**
     * Update Midtrans settings from admin payload.
     */
    public function updateMidtransSettings(array $payload): void
    {
        if (array_key_exists('is_production', $payload)) {
            $this->put('midtrans.is_production', ((bool) $payload['is_production']) ? '1' : '0');
        }

        if (array_key_exists('merchant_id', $payload)) {
            $merchantId = trim((string) ($payload['merchant_id'] ?? ''));
            $this->put('midtrans.merchant_id', $merchantId !== '' ? $merchantId : null);
        }

        if (array_key_exists('snap_url', $payload)) {
            $snapUrl = trim((string) ($payload['snap_url'] ?? ''));
            $this->put('midtrans.snap_url', $snapUrl !== '' ? $snapUrl : null);
        }

        if (array_key_exists('server_key', $payload)) {
            $serverKey = trim((string) ($payload['server_key'] ?? ''));
            if ($serverKey !== '') {
                $this->put('midtrans.server_key', $serverKey);
            }
        }

        if (array_key_exists('client_key', $payload)) {
            $clientKey = trim((string) ($payload['client_key'] ?? ''));
            if ($clientKey !== '') {
                $this->put('midtrans.client_key', $clientKey);
            }
        }
    }

    /**
     * Resolve E-Raport print settings with DB override and sane defaults.
     *
     * @return array{
     *     paper_size: string,
     *     orientation: string,
     *     margin_mm: int,
     *     default_print_format: string,
     *     print_theme: string,
     *     show_logo: bool,
     *     logo_url: string|null,
     *     header_title: string,
     *     header_subtitle: string,
     *     narrative_title: string,
     *     show_page_number: bool
     * }
     */
    public function getEraportPrintSettings(): array
    {
        $paperSize = strtoupper(trim((string) ($this->get('eraport.print.paper_size') ?? 'A4')));
        $allowedPaperSizes = ['A4', 'F4', 'LETTER', 'LEGAL'];
        if (! in_array($paperSize, $allowedPaperSizes, true)) {
            $paperSize = 'A4';
        }

        $orientation = strtolower(trim((string) ($this->get('eraport.print.orientation') ?? 'portrait')));
        if (! in_array($orientation, ['portrait', 'landscape'], true)) {
            $orientation = 'portrait';
        }

        $marginRaw = $this->get('eraport.print.margin_mm');
        $margin = is_numeric($marginRaw) ? (int) $marginRaw : 8;
        $margin = max(5, min(25, $margin));

        $defaultFormat = strtolower(trim((string) ($this->get('eraport.print.default_print_format') ?? 'hybrid')));
        if (! in_array($defaultFormat, ['matriks', 'naratif', 'hybrid'], true)) {
            $defaultFormat = 'hybrid';
        }

        $printTheme = strtolower(trim((string) ($this->get('eraport.print.theme') ?? 'classic')));
        if (! in_array($printTheme, ['classic', 'sky'], true)) {
            $printTheme = 'classic';
        }

        $showLogoRaw = $this->get('eraport.print.show_logo');
        $showLogo = $showLogoRaw !== null
            ? filter_var($showLogoRaw, FILTER_VALIDATE_BOOL)
            : true;

        $showPageNumberRaw = $this->get('eraport.print.show_page_number');
        $showPageNumber = $showPageNumberRaw !== null
            ? filter_var($showPageNumberRaw, FILTER_VALIDATE_BOOL)
            : true;

        $logoUrl = trim((string) ($this->get('eraport.print.logo_url') ?? ''));
        $headerTitle = trim((string) ($this->get('eraport.print.header_title') ?? 'Lembar E-Raport TK/PAUD'));
        $headerSubtitle = trim((string) ($this->get('eraport.print.header_subtitle') ?? ''));
        $narrativeTitle = trim((string) ($this->get('eraport.print.narrative_title') ?? 'Laporan Perkembangan Peserta Didik'));

        return [
            'paper_size' => $paperSize,
            'orientation' => $orientation,
            'margin_mm' => $margin,
            'default_print_format' => $defaultFormat,
            'print_theme' => $printTheme,
            'show_logo' => (bool) $showLogo,
            'logo_url' => $logoUrl !== '' ? $logoUrl : null,
            'header_title' => $headerTitle !== '' ? $headerTitle : 'Lembar E-Raport TK/PAUD',
            'header_subtitle' => $headerSubtitle,
            'narrative_title' => $narrativeTitle !== '' ? $narrativeTitle : 'Laporan Perkembangan Peserta Didik',
            'show_page_number' => (bool) $showPageNumber,
        ];
    }

    /**
     * Update E-Raport print settings from admin payload.
     */
    public function updateEraportPrintSettings(array $payload): void
    {
        if (array_key_exists('paper_size', $payload)) {
            $paperSize = strtoupper(trim((string) $payload['paper_size']));
            if (in_array($paperSize, ['A4', 'F4', 'LETTER', 'LEGAL'], true)) {
                $this->put('eraport.print.paper_size', $paperSize);
            }
        }

        if (array_key_exists('orientation', $payload)) {
            $orientation = strtolower(trim((string) $payload['orientation']));
            if (in_array($orientation, ['portrait', 'landscape'], true)) {
                $this->put('eraport.print.orientation', $orientation);
            }
        }

        if (array_key_exists('margin_mm', $payload)) {
            $margin = max(5, min(25, (int) $payload['margin_mm']));
            $this->put('eraport.print.margin_mm', (string) $margin);
        }

        if (array_key_exists('default_print_format', $payload)) {
            $format = strtolower(trim((string) $payload['default_print_format']));
            if (in_array($format, ['matriks', 'naratif', 'hybrid'], true)) {
                $this->put('eraport.print.default_print_format', $format);
            }
        }

        if (array_key_exists('print_theme', $payload)) {
            $printTheme = strtolower(trim((string) $payload['print_theme']));
            if (in_array($printTheme, ['classic', 'sky'], true)) {
                $this->put('eraport.print.theme', $printTheme);
            }
        }

        if (array_key_exists('show_logo', $payload)) {
            $this->put('eraport.print.show_logo', ((bool) $payload['show_logo']) ? '1' : '0');
        }

        if (array_key_exists('logo_url', $payload)) {
            $logoUrl = trim((string) ($payload['logo_url'] ?? ''));
            $this->put('eraport.print.logo_url', $logoUrl !== '' ? $logoUrl : null);
        }

        if (array_key_exists('header_title', $payload)) {
            $headerTitle = trim((string) ($payload['header_title'] ?? ''));
            $this->put('eraport.print.header_title', $headerTitle !== '' ? $headerTitle : null);
        }

        if (array_key_exists('header_subtitle', $payload)) {
            $headerSubtitle = trim((string) ($payload['header_subtitle'] ?? ''));
            $this->put('eraport.print.header_subtitle', $headerSubtitle !== '' ? $headerSubtitle : null);
        }

        if (array_key_exists('narrative_title', $payload)) {
            $narrativeTitle = trim((string) ($payload['narrative_title'] ?? ''));
            $this->put('eraport.print.narrative_title', $narrativeTitle !== '' ? $narrativeTitle : null);
        }

        if (array_key_exists('show_page_number', $payload)) {
            $this->put('eraport.print.show_page_number', ((bool) $payload['show_page_number']) ? '1' : '0');
        }
    }

    /**
     * Resolve school profile settings with sane defaults.
     *
     * @return array{
     *     school_name: string,
     *     school_short_name: string,
     *     app_name: string,
     *     principal_name: string,
     *     address: string,
     *     postal_code: string,
     *     phone: string,
     *     email: string,
     *     school_header_url: string|null,
     *     district_logo_url: string|null,
     *     school_logo_url: string|null,
     *     stamp_url: string|null
     * }
     */
    public function getSchoolProfileSettings(): array
    {
        $schoolName = trim((string) ($this->get('school_profile.school_name') ?? ''));
        $schoolShortName = trim((string) ($this->get('school_profile.school_short_name') ?? ''));
        $appName = trim((string) ($this->get('school_profile.app_name') ?? (string) config('app.name', 'Laravel')));
        $principalName = trim((string) ($this->get('school_profile.principal_name') ?? ''));
        $address = trim((string) ($this->get('school_profile.address') ?? ''));
        $postalCode = trim((string) ($this->get('school_profile.postal_code') ?? ''));
        $phone = trim((string) ($this->get('school_profile.phone') ?? ''));
        $email = trim((string) ($this->get('school_profile.email') ?? ''));
        $schoolHeaderUrl = trim((string) ($this->get('school_profile.school_header_url') ?? ''));
        $districtLogoUrl = trim((string) ($this->get('school_profile.district_logo_url') ?? ''));
        $schoolLogoUrl = trim((string) ($this->get('school_profile.school_logo_url') ?? ''));
        $stampUrl = trim((string) ($this->get('school_profile.stamp_url') ?? ''));

        return [
            'school_name' => $schoolName,
            'school_short_name' => $schoolShortName,
            'app_name' => $appName !== '' ? $appName : (string) config('app.name', 'Laravel'),
            'principal_name' => $principalName,
            'address' => $address,
            'postal_code' => $postalCode,
            'phone' => $phone,
            'email' => $email,
            'school_header_url' => $schoolHeaderUrl !== '' ? $schoolHeaderUrl : null,
            'district_logo_url' => $districtLogoUrl !== '' ? $districtLogoUrl : null,
            'school_logo_url' => $schoolLogoUrl !== '' ? $schoolLogoUrl : null,
            'stamp_url' => $stampUrl !== '' ? $stampUrl : null,
        ];
    }

    /**
     * Update school profile settings from admin payload.
     */
    public function updateSchoolProfileSettings(array $payload): void
    {
        if (array_key_exists('school_name', $payload)) {
            $this->put('school_profile.school_name', trim((string) ($payload['school_name'] ?? '')) ?: null);
        }

        if (array_key_exists('school_short_name', $payload)) {
            $this->put('school_profile.school_short_name', trim((string) ($payload['school_short_name'] ?? '')) ?: null);
        }

        if (array_key_exists('app_name', $payload)) {
            $this->put('school_profile.app_name', trim((string) ($payload['app_name'] ?? '')) ?: null);
        }

        if (array_key_exists('principal_name', $payload)) {
            $this->put('school_profile.principal_name', trim((string) ($payload['principal_name'] ?? '')) ?: null);
        }

        if (array_key_exists('address', $payload)) {
            $this->put('school_profile.address', trim((string) ($payload['address'] ?? '')) ?: null);
        }

        if (array_key_exists('postal_code', $payload)) {
            $this->put('school_profile.postal_code', trim((string) ($payload['postal_code'] ?? '')) ?: null);
        }

        if (array_key_exists('phone', $payload)) {
            $this->put('school_profile.phone', trim((string) ($payload['phone'] ?? '')) ?: null);
        }

        if (array_key_exists('email', $payload)) {
            $this->put('school_profile.email', trim((string) ($payload['email'] ?? '')) ?: null);
        }

        if (array_key_exists('school_header_url', $payload)) {
            $this->put('school_profile.school_header_url', trim((string) ($payload['school_header_url'] ?? '')) ?: null);
        }

        if (array_key_exists('district_logo_url', $payload)) {
            $this->put('school_profile.district_logo_url', trim((string) ($payload['district_logo_url'] ?? '')) ?: null);
        }

        if (array_key_exists('school_logo_url', $payload)) {
            $this->put('school_profile.school_logo_url', trim((string) ($payload['school_logo_url'] ?? '')) ?: null);
        }

        if (array_key_exists('stamp_url', $payload)) {
            $this->put('school_profile.stamp_url', trim((string) ($payload['stamp_url'] ?? '')) ?: null);
        }
    }

    /**
     * Resolve website settings used in landing page.
     *
     * @return array{
     *     short_name: string,
     *     full_name: string,
     *     logo_url: string|null,
     *     hero_background_url: string|null
     * }
     */
    public function getWebsiteSettings(): array
    {
        $shortName = trim((string) ($this->get('website.short_name') ?? ''));
        $fullName = trim((string) ($this->get('website.full_name') ?? ''));
        $logoUrl = trim((string) ($this->get('website.logo_url') ?? ''));
        $heroBackgroundUrl = trim((string) ($this->get('website.hero_background_url') ?? ''));

        return [
            'short_name' => $shortName !== '' ? $shortName : 'TKIT Al-Multazam',
            'full_name' => $fullName !== '' ? $fullName : 'TKIT Al-Multazam',
            'logo_url' => $logoUrl !== '' ? $logoUrl : null,
            'hero_background_url' => $heroBackgroundUrl !== '' ? $heroBackgroundUrl : null,
        ];
    }

    /**
     * Update website settings from admin payload.
     */
    public function updateWebsiteSettings(array $payload): void
    {
        if (array_key_exists('short_name', $payload)) {
            $this->put('website.short_name', trim((string) ($payload['short_name'] ?? '')) ?: null);
        }

        if (array_key_exists('full_name', $payload)) {
            $this->put('website.full_name', trim((string) ($payload['full_name'] ?? '')) ?: null);
        }

        if (array_key_exists('logo_url', $payload)) {
            $this->put('website.logo_url', trim((string) ($payload['logo_url'] ?? '')) ?: null);
        }

        if (array_key_exists('hero_background_url', $payload)) {
            $this->put('website.hero_background_url', trim((string) ($payload['hero_background_url'] ?? '')) ?: null);
        }
    }

    /**
     * Resolve FCM settings with DB override and ENV fallback.
     *
     * @return array{
     *     enabled: bool,
     *     project_id: string,
     *     client_email: string,
     *     private_key: string,
     *     service_account_json: string|null,
     *     service_account_path: string|null,
     *     api_key: string,
     *     auth_domain: string,
     *     messaging_sender_id: string,
     *     app_id: string,
     *     vapid_public_key: string
     * }
     */
    public function getFcmSettings(): array
    {
        $enabledRaw = $this->get('fcm.enabled');
        $projectIdRaw = $this->get('fcm.project_id');
        $clientEmailRaw = $this->get('fcm.client_email');
        $privateKeyRaw = $this->get('fcm.private_key');
        $serviceAccountJsonRaw = $this->get('fcm.service_account_json');
        $serviceAccountPathRaw = $this->get('fcm.service_account_path');
        $apiKeyRaw = $this->get('fcm.api_key');
        $authDomainRaw = $this->get('fcm.auth_domain');
        $messagingSenderIdRaw = $this->get('fcm.messaging_sender_id');
        $appIdRaw = $this->get('fcm.app_id');
        $vapidPublicKeyRaw = $this->get('fcm.vapid_public_key');

        $enabled = $enabledRaw !== null
            ? filter_var($enabledRaw, FILTER_VALIDATE_BOOL)
            : (bool) config('services.firebase.enabled', false);

        $serviceAccountJson = $serviceAccountJsonRaw ?? (string) config('services.firebase.service_account_json', '');
        $serviceAccountPath = $serviceAccountPathRaw ?? (string) config('services.firebase.service_account_path', '');
        $jsonConfig = $this->resolveFirebaseJsonConfig($serviceAccountJson, $serviceAccountPath);

        $projectId = $projectIdRaw ?? (string) (config('services.firebase.project_id') ?: ($jsonConfig['project_id'] ?? ''));
        $clientEmail = $clientEmailRaw ?? (string) (config('services.firebase.client_email') ?: ($jsonConfig['client_email'] ?? ''));
        $privateKeyValue = $privateKeyRaw ?? (string) (config('services.firebase.private_key') ?: ($jsonConfig['private_key'] ?? ''));
        $privateKey = str_replace('\n', "\n", $privateKeyValue);

        $apiKey = $apiKeyRaw ?? (string) config('services.firebase.api_key', '');
        $authDomain = $authDomainRaw ?? (string) config('services.firebase.auth_domain', '');
        $messagingSenderId = $messagingSenderIdRaw ?? (string) config('services.firebase.messaging_sender_id', '');
        $appId = $appIdRaw ?? (string) config('services.firebase.app_id', '');
        $vapidPublicKey = $vapidPublicKeyRaw ?? (string) config('services.firebase.vapid_public_key', '');

        return [
            'enabled' => (bool) $enabled,
            'project_id' => trim($projectId),
            'client_email' => trim($clientEmail),
            'private_key' => trim($privateKey),
            'service_account_json' => trim($serviceAccountJson) !== '' ? $serviceAccountJson : null,
            'service_account_path' => trim($serviceAccountPath) !== '' ? trim($serviceAccountPath) : null,
            'api_key' => trim($apiKey),
            'auth_domain' => trim($authDomain),
            'messaging_sender_id' => trim($messagingSenderId),
            'app_id' => trim($appId),
            'vapid_public_key' => trim($vapidPublicKey),
        ];
    }

    /**
     * Return FCM settings for admin UI.
     *
     * @return array{
     *     enabled: bool,
     *     project_id: string|null,
     *     client_email: string|null,
     *     private_key: string|null,
     *     service_account_json: string|null,
     *     service_account_path: string|null,
     *     api_key: string|null,
     *     auth_domain: string|null,
     *     messaging_sender_id: string|null,
     *     app_id: string|null,
     *     vapid_public_key: string|null
     * }
     */
    public function getFcmSettingsForAdmin(): array
    {
        $resolved = $this->getFcmSettings();

        return [
            'enabled' => $resolved['enabled'],
            'project_id' => $resolved['project_id'] !== '' ? $resolved['project_id'] : null,
            'client_email' => $resolved['client_email'] !== '' ? $resolved['client_email'] : null,
            'private_key' => $resolved['private_key'] !== '' ? $resolved['private_key'] : null,
            'service_account_json' => $resolved['service_account_json'],
            'service_account_path' => $resolved['service_account_path'],
            'api_key' => $resolved['api_key'] !== '' ? $resolved['api_key'] : null,
            'auth_domain' => $resolved['auth_domain'] !== '' ? $resolved['auth_domain'] : null,
            'messaging_sender_id' => $resolved['messaging_sender_id'] !== '' ? $resolved['messaging_sender_id'] : null,
            'app_id' => $resolved['app_id'] !== '' ? $resolved['app_id'] : null,
            'vapid_public_key' => $resolved['vapid_public_key'] !== '' ? $resolved['vapid_public_key'] : null,
        ];
    }

    /**
     * Return FCM settings for Inertia shared props / web client bootstrap.
     *
     * @return array{
     *     enabled: bool,
     *     api_key: string|null,
     *     auth_domain: string|null,
     *     project_id: string|null,
     *     messaging_sender_id: string|null,
     *     app_id: string|null,
     *     vapid_public_key: string|null
     * }
     */
    public function getFcmSettingsForClient(): array
    {
        $resolved = $this->getFcmSettings();

        $isComplete = $resolved['enabled']
            && $resolved['api_key'] !== ''
            && $resolved['project_id'] !== ''
            && $resolved['messaging_sender_id'] !== ''
            && $resolved['app_id'] !== ''
            && $resolved['vapid_public_key'] !== '';

        return [
            'enabled' => $isComplete,
            'api_key' => $resolved['api_key'] !== '' ? $resolved['api_key'] : null,
            'auth_domain' => $resolved['auth_domain'] !== '' ? $resolved['auth_domain'] : null,
            'project_id' => $resolved['project_id'] !== '' ? $resolved['project_id'] : null,
            'messaging_sender_id' => $resolved['messaging_sender_id'] !== '' ? $resolved['messaging_sender_id'] : null,
            'app_id' => $resolved['app_id'] !== '' ? $resolved['app_id'] : null,
            'vapid_public_key' => $resolved['vapid_public_key'] !== '' ? $resolved['vapid_public_key'] : null,
        ];
    }

    /**
     * Update FCM settings from admin payload.
     */
    public function updateFcmSettings(array $payload): void
    {
        if (array_key_exists('enabled', $payload)) {
            $this->put('fcm.enabled', ((bool) $payload['enabled']) ? '1' : '0');
        }

        $stringSettings = [
            'project_id' => 'fcm.project_id',
            'client_email' => 'fcm.client_email',
            'private_key' => 'fcm.private_key',
            'service_account_json' => 'fcm.service_account_json',
            'service_account_path' => 'fcm.service_account_path',
            'api_key' => 'fcm.api_key',
            'auth_domain' => 'fcm.auth_domain',
            'messaging_sender_id' => 'fcm.messaging_sender_id',
            'app_id' => 'fcm.app_id',
            'vapid_public_key' => 'fcm.vapid_public_key',
        ];

        foreach ($stringSettings as $payloadKey => $settingKey) {
            if (! array_key_exists($payloadKey, $payload)) {
                continue;
            }

            $value = (string) ($payload[$payloadKey] ?? '');
            if ($payloadKey === 'private_key' || $payloadKey === 'service_account_json') {
                $value = trim($value);
                $this->put($settingKey, $value !== '' ? $value : null);
                continue;
            }

            $value = trim($value);
            $this->put($settingKey, $value !== '' ? $value : null);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function resolveFirebaseJsonConfig(?string $serviceAccountJson, ?string $serviceAccountPath): array
    {
        $jsonConfig = [];

        if (is_string($serviceAccountJson) && trim($serviceAccountJson) !== '') {
            $decoded = json_decode($serviceAccountJson, true);
            if (is_array($decoded)) {
                $jsonConfig = $decoded;
            }
        }

        if ($jsonConfig === [] && is_string($serviceAccountPath) && trim($serviceAccountPath) !== '') {
            $path = trim($serviceAccountPath);
            if (is_file($path)) {
                $decoded = json_decode((string) file_get_contents($path), true);
                if (is_array($decoded)) {
                    $jsonConfig = $decoded;
                }
            }
        }

        return $jsonConfig;
    }

    private function get(string $key): ?string
    {
        return SystemSetting::query()
            ->where('key', $key)
            ->value('value');
    }

    private function put(string $key, ?string $value): void
    {
        if ($value === null || $value === '') {
            SystemSetting::query()->where('key', $key)->delete();

            return;
        }

        SystemSetting::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value],
        );
    }

}
