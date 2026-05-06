<?php

namespace App\Services\Ppdb;

use App\Services\SystemSettingService;
use Illuminate\Http\Client\Factory as HttpFactory;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Arr;
use RuntimeException;

class MidtransService
{
    public function __construct(
        private readonly HttpFactory $http,
        private readonly SystemSettingService $systemSettingService,
    ) {}

    /**
     * Create Snap transaction and return token + redirect URL.
     *
     * @return array{
     *     token: string,
     *     redirect_url: string|null,
     *     order_id: string,
     *     raw: array<string, mixed>
     * }
     */
    public function createSnapTransaction(array $payload): array
    {
        $midtrans = $this->systemSettingService->getMidtransSettings();
        $serverKey = (string) ($midtrans['server_key'] ?? '');
        if ($serverKey === '') {
            throw new RuntimeException('MIDTRANS_SERVER_KEY belum dikonfigurasi.');
        }

        $url = rtrim($this->snapBaseUrl(), '/').'/transactions';

        try {
            $response = $this->http
                ->withBasicAuth($serverKey, '')
                ->timeout(15)
                ->acceptJson()
                ->asJson()
                ->post($url, $payload)
                ->throw()
                ->json();
        } catch (RequestException $exception) {
            $message = Arr::get($exception->response?->json(), 'error_messages.0')
                ?? Arr::get($exception->response?->json(), 'status_message')
                ?? 'Gagal membuat transaksi Midtrans.';

            throw new RuntimeException((string) $message, (int) $exception->getCode(), $exception);
        }

        $token = (string) ($response['token'] ?? '');
        $orderId = (string) data_get($payload, 'transaction_details.order_id', '');

        if ($token === '' || $orderId === '') {
            throw new RuntimeException('Response Midtrans tidak valid (token/order_id kosong).');
        }

        return [
            'token' => $token,
            'redirect_url' => Arr::get($response, 'redirect_url'),
            'order_id' => $orderId,
            'raw' => is_array($response) ? $response : [],
        ];
    }

    /**
     * Fetch transaction status from Midtrans Core API by order id.
     *
     * @return array<string, mixed>
     */
    public function getTransactionStatus(string $orderId): array
    {
        $midtrans = $this->systemSettingService->getMidtransSettings();
        $serverKey = (string) ($midtrans['server_key'] ?? '');
        if ($serverKey === '') {
            throw new RuntimeException('MIDTRANS_SERVER_KEY belum dikonfigurasi.');
        }

        $url = rtrim($this->coreApiBaseUrl(), '/').'/'.rawurlencode($orderId).'/status';

        try {
            $response = $this->http
                ->withBasicAuth($serverKey, '')
                ->timeout(15)
                ->acceptJson()
                ->get($url)
                ->throw()
                ->json();
        } catch (RequestException $exception) {
            $message = Arr::get($exception->response?->json(), 'error_messages.0')
                ?? Arr::get($exception->response?->json(), 'status_message')
                ?? 'Gagal mengambil status transaksi Midtrans.';

            throw new RuntimeException((string) $message, (int) $exception->getCode(), $exception);
        }

        return is_array($response) ? $response : [];
    }

    /**
     * Validate Midtrans notification signature.
     */
    public function isValidNotificationSignature(array $notification): bool
    {
        $midtrans = $this->systemSettingService->getMidtransSettings();
        $serverKey = (string) ($midtrans['server_key'] ?? '');
        if ($serverKey === '') {
            return false;
        }

        $orderId = (string) ($notification['order_id'] ?? '');
        $statusCode = (string) ($notification['status_code'] ?? '');
        $grossAmount = (string) ($notification['gross_amount'] ?? '');
        $signatureKey = (string) ($notification['signature_key'] ?? '');

        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
            return false;
        }

        $computed = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($computed, $signatureKey);
    }

    /**
     * Map Midtrans transaction status to domain status.
     *
     * @return array{payment_status: string, pendaftar_status: string}
     */
    public function mapStatus(string $transactionStatus, ?string $fraudStatus = null): array
    {
        $status = strtolower(trim($transactionStatus));
        $fraud = strtolower(trim((string) $fraudStatus));

        if ($status === 'capture') {
            if ($fraud === 'challenge') {
                return [
                    'payment_status' => 'menunggu_verifikasi',
                    'pendaftar_status' => 'belum_bayar',
                ];
            }

            return [
                'payment_status' => 'lunas',
                'pendaftar_status' => 'sudah_bayar',
            ];
        }

        if ($status === 'settlement') {
            return [
                'payment_status' => 'lunas',
                'pendaftar_status' => 'sudah_bayar',
            ];
        }

        if (in_array($status, ['pending', 'authorize'], true)) {
            return [
                'payment_status' => 'pending',
                'pendaftar_status' => 'belum_bayar',
            ];
        }

        if (in_array($status, ['deny', 'expire', 'cancel', 'failure'], true)) {
            return [
                'payment_status' => 'ditolak',
                'pendaftar_status' => 'gagal',
            ];
        }

        return [
            'payment_status' => 'pending',
            'pendaftar_status' => 'belum_bayar',
        ];
    }

    private function snapBaseUrl(): string
    {
        $midtrans = $this->systemSettingService->getMidtransSettings();
        $configured = trim((string) ($midtrans['snap_url'] ?? ''));
        if ($configured !== '') {
            return $configured;
        }

        $isProduction = (bool) ($midtrans['is_production'] ?? false);

        return $isProduction
            ? 'https://app.midtrans.com/snap/v1'
            : 'https://app.sandbox.midtrans.com/snap/v1';
    }

    private function coreApiBaseUrl(): string
    {
        $midtrans = $this->systemSettingService->getMidtransSettings();
        $isProduction = (bool) ($midtrans['is_production'] ?? false);

        return $isProduction
            ? 'https://api.midtrans.com/v2'
            : 'https://api.sandbox.midtrans.com/v2';
    }
}
