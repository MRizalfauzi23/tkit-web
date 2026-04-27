<?php

namespace App\Http\Controllers\Api\V1\Ppdb;

use App\Http\Controllers\Api\V1\ApiController;
use App\Models\Biaya;
use App\Models\JenisPembayaran;
use App\Models\Pendaftar;
use App\Models\PembayaranSeleksi;
use App\Models\User;
use App\Services\Master\BiayaResolverService;
use App\Services\Notification\FcmNotificationDispatcher;
use App\Services\Ppdb\MidtransService;
use App\Services\SystemSettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PembayaranController extends ApiController
{
    public function __construct(
        private readonly MidtransService $midtransService,
        private readonly BiayaResolverService $biayaResolverService,
        private readonly SystemSettingService $systemSettingService,
        private readonly FcmNotificationDispatcher $fcmNotificationDispatcher,
    ) {}

    /**
     * Ambil riwayat pembayaran Midtrans untuk pendaftar yang sedang login.
     */
    public function history(Request $request): JsonResponse
    {
        $user = $request->user();
        $pendaftar = $user?->pendaftar()->first(['id']);

        if ($pendaftar === null) {
            throw ValidationException::withMessages([
                'pendaftar' => ['Akun ini belum terhubung ke data pendaftar.'],
            ]);
        }

        $perPage = max(1, min($request->integer('per_page', 10), 50));

        $paginator = PembayaranSeleksi::query()
            ->with([
                'biaya:id,jenis_pembayaran_id,nominal',
                'biaya.jenisPembayaran:id,kode,nama',
            ])
            ->where('pendaftar_id', $pendaftar->id)
            ->where('gateway_provider', 'midtrans')
            ->orderByDesc('id')
            ->paginate($perPage);

        $paginator->getCollection()->transform(function (PembayaranSeleksi $item): array {
            return [
                'id' => $item->id,
                'kode_pembayaran' => $item->kode_pembayaran,
                'order_id' => $item->gateway_order_id,
                'nominal_tagihan' => (float) $item->nominal_tagihan,
                'nominal_bayar' => $item->nominal_bayar !== null ? (float) $item->nominal_bayar : null,
                'status_pembayaran' => $item->status_pembayaran,
                'gateway_transaction_status' => $item->gateway_transaction_status,
                'metode_pembayaran' => $item->metode_pembayaran,
                'tanggal_bayar' => $item->tanggal_bayar?->toDateString(),
                'redirect_url' => $item->gateway_redirect_url,
                'created_at' => $item->created_at?->toISOString(),
                'updated_at' => $item->updated_at?->toISOString(),
                'jenis_pembayaran' => [
                    'kode' => $item->biaya?->jenisPembayaran?->kode,
                    'nama' => $item->biaya?->jenisPembayaran?->nama,
                ],
            ];
        });

        return $this->successResponse(
            'Riwayat pembayaran berhasil diambil.',
            $paginator->items(),
            $this->paginationMeta($paginator),
        );
    }

    /**
     * Buat transaksi Midtrans Snap untuk user pendaftar yang sedang login.
     */
    public function createMidtransSnapTransaction(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'jenis_pembayaran_kode' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $pendaftar = $user?->pendaftar()->with(['gelombangPpdb', 'tahunAjaran'])->first();

        if ($pendaftar === null) {
            throw ValidationException::withMessages([
                'pendaftar' => ['Akun ini belum terhubung ke data pendaftar.'],
            ]);
        }

        $requestedJenisPembayaranKode = isset($validated['jenis_pembayaran_kode'])
            ? Str::upper(trim((string) $validated['jenis_pembayaran_kode']))
            : null;

        [$jenisPembayaran, $biaya] = $this->resolveJenisPembayaranAndBiaya(
            $pendaftar,
            $requestedJenisPembayaranKode,
        );

        if ($jenisPembayaran === null || $biaya === null) {
            throw ValidationException::withMessages([
                'jenis_pembayaran_kode' => ['Belum ada jenis pembayaran aktif dengan konfigurasi biaya yang sesuai untuk pendaftar ini.'],
            ]);
        }

        $orderId = $this->generateOrderId((string) $pendaftar->nomor_pendaftaran);

        $snapPayload = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => (int) round((float) $biaya->nominal),
            ],
            'item_details' => [
                [
                    'id' => (string) $biaya->id,
                    'price' => (int) round((float) $biaya->nominal),
                    'quantity' => 1,
                    'name' => (string) $jenisPembayaran->nama,
                ],
            ],
            'customer_details' => [
                'first_name' => (string) $pendaftar->nama_lengkap,
                'email' => (string) ($user?->email ?? ''),
                'phone' => (string) ($user?->phone ?? $pendaftar->no_hp_ayah ?? ''),
            ],
            'custom_field1' => (string) ($pendaftar->nomor_pendaftaran ?? ''),
            'custom_field2' => (string) $jenisPembayaran->kode,
            'custom_field3' => (string) ($validated['notes'] ?? ''),
        ];

        $snap = $this->midtransService->createSnapTransaction($snapPayload);

        $pembayaran = DB::transaction(function () use ($pendaftar, $biaya, $orderId, $snap, $snapPayload): PembayaranSeleksi {
            /** @var PembayaranSeleksi $payment */
            $payment = PembayaranSeleksi::query()->create([
                'pendaftar_id' => $pendaftar->id,
                'biaya_id' => $biaya->id,
                'kode_pembayaran' => $orderId,
                'nominal_tagihan' => $biaya->nominal,
                'status_pembayaran' => 'pending',
                'gateway_provider' => 'midtrans',
                'gateway_order_id' => $orderId,
                'gateway_redirect_url' => $snap['redirect_url'],
                'gateway_snap_token' => $snap['token'],
                'gateway_last_payload' => [
                    'request' => $snapPayload,
                    'response' => $snap['raw'],
                ],
            ]);

            $pendaftar->update([
                'status_pembayaran' => 'belum_bayar',
            ]);

            return $payment->refresh();
        });

        $midtransSettings = $this->systemSettingService->getMidtransSettings();

        return $this->successResponse('Transaksi Midtrans berhasil dibuat.', [
            'id' => $pembayaran->id,
            'order_id' => $pembayaran->gateway_order_id,
            'snap_token' => $pembayaran->gateway_snap_token,
            'redirect_url' => $pembayaran->gateway_redirect_url,
            'client_key' => (string) ($midtransSettings['client_key'] ?? ''),
            'merchant_id' => (string) ($midtransSettings['merchant_id'] ?? ''),
            'is_production' => (bool) ($midtransSettings['is_production'] ?? false),
        ], [], 201);
    }

    /**
     * Endpoint webhook notifikasi Midtrans.
     */
    public function handleMidtransNotification(Request $request): JsonResponse
    {
        $payload = $request->all();
        if (!is_array($payload)) {
            throw ValidationException::withMessages([
                'payload' => ['Payload notifikasi Midtrans tidak valid.'],
            ]);
        }

        if (!$this->midtransService->isValidNotificationSignature($payload)) {
            return response()->json([
                'success' => false,
                'message' => 'Signature Midtrans tidak valid.',
                'data' => null,
                'meta' => [],
            ], 403);
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        if ($orderId === '') {
            throw ValidationException::withMessages([
                'order_id' => ['order_id wajib ada pada notifikasi Midtrans.'],
            ]);
        }

        /** @var PembayaranSeleksi|null $payment */
        $payment = PembayaranSeleksi::query()
            ->where('gateway_order_id', $orderId)
            ->orWhere('kode_pembayaran', $orderId)
            ->first();

        if ($payment === null) {
            throw ValidationException::withMessages([
                'order_id' => ['Order pembayaran tidak ditemukan.'],
            ]);
        }

        $mappedStatus = $this->midtransService->mapStatus(
            (string) ($payload['transaction_status'] ?? ''),
            isset($payload['fraud_status']) ? (string) $payload['fraud_status'] : null,
        );

        $previousPaymentStatus = (string) $payment->status_pembayaran;
        $previousPendaftarStatus = (string) ($payment->pendaftar?->status_pembayaran ?? 'belum_bayar');

        DB::transaction(function () use ($payment, $payload, $mappedStatus): void {
            $grossAmount = isset($payload['gross_amount']) ? (float) $payload['gross_amount'] : null;
            $transactionStatus = (string) ($payload['transaction_status'] ?? '');
            $paymentType = (string) ($payload['payment_type'] ?? '');

            $payment->update([
                'status_pembayaran' => $mappedStatus['payment_status'],
                'nominal_bayar' => $grossAmount !== null ? $grossAmount : $payment->nominal_bayar,
                'metode_pembayaran' => $paymentType !== '' ? $paymentType : $payment->metode_pembayaran,
                'tanggal_bayar' => in_array($mappedStatus['payment_status'], ['lunas', 'menunggu_verifikasi'], true)
                    ? ($payment->tanggal_bayar ?? now()->toDateString())
                    : $payment->tanggal_bayar,
                'gateway_provider' => 'midtrans',
                'gateway_order_id' => (string) ($payload['order_id'] ?? $payment->gateway_order_id),
                'gateway_transaction_id' => (string) ($payload['transaction_id'] ?? $payment->gateway_transaction_id),
                'gateway_transaction_status' => $transactionStatus !== ''
                    ? $transactionStatus
                    : $payment->gateway_transaction_status,
                'gateway_last_payload' => $payload,
            ]);

            $payment->pendaftar()->update([
                'status_pembayaran' => $mappedStatus['pendaftar_status'],
            ]);
        });

        $payment->refresh();
        $payment->loadMissing(['pendaftar:id,nomor_pendaftaran,nama_lengkap,status_pembayaran']);
        $this->dispatchAdminPaymentSuccessNotification(
            $payment,
            $mappedStatus['payment_status'],
            $mappedStatus['pendaftar_status'],
            $previousPaymentStatus,
            $previousPendaftarStatus,
        );

        return $this->successResponse('Notifikasi Midtrans berhasil diproses.', [
            'order_id' => $orderId,
            'status' => $mappedStatus,
        ]);
    }

    private function generateOrderId(string $nomorPendaftaran): string
    {
        $sanitized = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $nomorPendaftaran) ?? 'PRS');
        $timestamp = now()->format('YmdHis');
        $suffix = strtoupper(Str::random(4));
        $orderId = sprintf('%s-%s-%s', Str::limit($sanitized, 20, ''), $timestamp, $suffix);

        return Str::upper($orderId);
    }

    /**
     * @return array{0: ?JenisPembayaran, 1: ?Biaya}
     */
    private function resolveJenisPembayaranAndBiaya(Pendaftar $pendaftar, ?string $requestedKode): array
    {
        $candidates = $this->loadJenisPembayaranCandidates($requestedKode);

        foreach ($candidates as $candidate) {
            $candidateBiaya = $this->biayaResolverService->resolveForPendaftar($pendaftar, $candidate->id);

            if ($candidateBiaya !== null) {
                return [$candidate, $candidateBiaya];
            }
        }

        return [null, null];
    }

    /**
     * Prioritaskan kode yang diminta, lalu lanjut jenis pembayaran aktif lainnya.
     */
    private function loadJenisPembayaranCandidates(?string $requestedKode): Collection
    {
        return JenisPembayaran::query()
            ->where('is_active', true)
            ->when(
                $requestedKode !== null && $requestedKode !== '',
                fn ($query) => $query->orderByRaw(
                    'CASE WHEN UPPER(TRIM(kode)) = ? THEN 0 ELSE 1 END',
                    [$requestedKode],
                ),
            )
            ->orderBy('id')
            ->get();
    }

    private function dispatchAdminPaymentSuccessNotification(
        PembayaranSeleksi $payment,
        string $currentPaymentStatus,
        string $currentPendaftarStatus,
        string $previousPaymentStatus,
        string $previousPendaftarStatus,
    ): void {
        $isSuccessful = $currentPaymentStatus === 'lunas' || $currentPendaftarStatus === 'sudah_bayar';
        $alreadyHandled = $previousPaymentStatus === 'lunas' || $previousPendaftarStatus === 'sudah_bayar';

        if (! $isSuccessful || $alreadyHandled) {
            return;
        }

        $adminUserIds = User::query()
            ->where('is_active', true)
            ->where(function ($query): void {
                $query->whereNull('role')
                    ->orWhere('role', '!=', 'pendaftar');
            })
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();

        if ($adminUserIds === []) {
            return;
        }

        $namaPendaftar = (string) ($payment->pendaftar?->nama_lengkap ?? 'Pendaftar');
        $nomorPendaftaran = (string) ($payment->pendaftar?->nomor_pendaftaran ?? '-');
        $nominal = $payment->nominal_bayar !== null ? (float) $payment->nominal_bayar : (float) $payment->nominal_tagihan;
        $nominalLabel = 'Rp '.number_format($nominal, 0, ',', '.');

        $this->fcmNotificationDispatcher->dispatchToUsers(
            $adminUserIds,
            [
                'title' => 'Pembayaran Berhasil',
                'body' => "{$namaPendaftar} ({$nomorPendaftaran}) telah membayar {$nominalLabel}.",
            ],
            [
                'category' => 'ppdb_payment_success',
                'pendaftar_id' => (int) ($payment->pendaftar_id ?? 0),
                'pembayaran_id' => (int) $payment->id,
                'nomor_pendaftaran' => $nomorPendaftaran,
                'nominal_bayar' => $nominal,
                'url' => '/',
            ],
        );
    }
}
