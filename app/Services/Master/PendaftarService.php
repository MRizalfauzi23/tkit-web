<?php

namespace App\Services\Master;

use App\Models\GelombangPpdb;
use App\Models\JenisPendaftaran;
use App\Models\Pendaftar;
use App\Models\Rombel;
use App\Models\User;
use App\Services\Notification\FcmNotificationDispatcher;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PendaftarService
{
    public function __construct(
        private readonly NomorPendaftaranService $nomorPendaftaranService,
        private readonly FcmNotificationDispatcher $fcmNotificationDispatcher,
    ) {}

    /**
     * Get paginated pendaftar data.
     */
    public function paginate(int $perPage = 10, array $filters = []): LengthAwarePaginator
    {
        $query = Pendaftar::query()
            ->with([
                'tahunAjaran',
                'gelombangPpdb',
                'kelas',
                'rombel',
                'jenisPendaftaran',
                'user',
            ]);

        $jenisPendaftaranId = isset($filters['jenis_pendaftaran_id']) ? (int) $filters['jenis_pendaftaran_id'] : null;
        $jenisKelamin = $filters['jenis_kelamin'] ?? null;
        $statusPembayaran = $filters['status_pembayaran'] ?? null;

        if ($jenisPendaftaranId !== null && $jenisPendaftaranId > 0) {
            $query->where('jenis_pendaftaran_id', $jenisPendaftaranId);
        }

        if (in_array($jenisKelamin, ['L', 'P'], true)) {
            $query->where('jenis_kelamin', $jenisKelamin);
        }

        if (in_array($statusPembayaran, ['belum_bayar', 'sudah_bayar', 'gagal'], true)) {
            $query->where('status_pembayaran', $statusPembayaran);
        }

        $paginator = $query
            ->orderByDesc('id')
            ->paginate($perPage);

        $paginator->getCollection()->transform(function (Pendaftar $pendaftar): Pendaftar {
            $pendaftar->setAttribute('username', $pendaftar->user?->username);
            $pendaftar->setAttribute('usia', $this->buildUsiaLabel($pendaftar));

            return $pendaftar;
        });

        return $paginator;
    }

    /**
     * Get paginated student data (role-based).
     */
    public function paginateStudents(int $perPage = 10): LengthAwarePaginator
    {
        $paginator = Pendaftar::query()
            ->with([
                'tahunAjaran',
                'gelombangPpdb',
                'kelas',
                'rombel',
                'jenisPendaftaran',
                'user',
            ])
            ->whereHas('user', fn ($query) => $query->where('role', 'siswa'))
            ->orderByDesc('id')
            ->paginate($perPage);

        $paginator->getCollection()->transform(function (Pendaftar $pendaftar): Pendaftar {
            $pendaftar->setAttribute('username', $pendaftar->user?->username);
            $pendaftar->setAttribute('usia', $this->buildUsiaLabel($pendaftar));

            return $pendaftar;
        });

        return $paginator;
    }

    /**
     * Create a new pendaftar and generate user account.
     */
    public function create(array $payload): Pendaftar
    {
        return DB::transaction(function () use ($payload): Pendaftar {
            $gelombang = GelombangPpdb::query()->findOrFail($payload['gelombang_ppdb_id']);

            if (isset($payload['rombel_id'])) {
                $rombel = Rombel::query()->find($payload['rombel_id']);
                if ($rombel === null) {
                    throw ValidationException::withMessages([
                        'rombel_id' => ['Rombel tidak ditemukan.'],
                    ]);
                }

                $payload['kelas_id'] = $rombel->kelas_id;
            }

            $jenisPendaftaran = JenisPendaftaran::query()
                ->whereKey($payload['jenis_pendaftaran_id'])
                ->where('is_active', true)
                ->firstOrFail();

            if (strtoupper((string) $jenisPendaftaran->kode) === 'PINDAHAN' && empty($payload['kelas_id'])) {
                throw ValidationException::withMessages([
                    'kelas_id' => ['Kelas tujuan wajib diisi untuk jenis pendaftaran pindahan.'],
                ]);
            }

            if (($payload['asal_sekolah_tipe'] ?? null) === 'almultazam') {
                $payload['asal_sekolah_lainnya'] = null;
            }

            $sdmStatus = (string) ($payload['sdm_status'] ?? (((bool) ($payload['is_sdm_almultazam'] ?? false)) ? 'ya' : 'tidak'));
            $payload['sdm_status'] = in_array($sdmStatus, ['ya', 'tidak', 'lainnya'], true) ? $sdmStatus : 'tidak';
            $payload['is_sdm_almultazam'] = $payload['sdm_status'] === 'ya';

            if (! ((bool) ($payload['is_sdm_almultazam'] ?? false))) {
                $payload['sdm_unit_kerja'] = null;
            }

            $nomorPendaftaran = $this->nomorPendaftaranService->generate((int) $gelombang->tahun_ajaran_id, $jenisPendaftaran);
            $generatedEmail = Str::lower($nomorPendaftaran).'@ppdb.local';
            $generatedUsername = $nomorPendaftaran;
            $plainPassword = Str::upper(Str::random(8));

            $user = User::create([
                'name' => $payload['nama_lengkap'],
                'username' => $generatedUsername,
                'email' => $generatedEmail,
                'phone' => null,
                'password' => $plainPassword,
                'role' => 'pendaftar',
                'is_active' => true,
            ]);

            $pendaftar = Pendaftar::create([
                ...$payload,
                'user_id' => $user->id,
                'tahun_ajaran_id' => $gelombang->tahun_ajaran_id,
                'nomor_pendaftaran' => $nomorPendaftaran,
                'password_plaintext' => $plainPassword,
                'status_seleksi' => $payload['status_seleksi'] ?? 'submit',
                'status_pembayaran' => $payload['status_pembayaran'] ?? 'belum_bayar',
                'is_sdm_almultazam' => (bool) ($payload['is_sdm_almultazam'] ?? false),
                'sdm_status' => (string) ($payload['sdm_status'] ?? 'tidak'),
            ]);

            return $pendaftar->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'rombel', 'jenisPendaftaran', 'user']);
        });
    }

    /**
     * Update pendaftar.
     */
    public function update(Pendaftar $pendaftar, array $payload): Pendaftar
    {
        return DB::transaction(function () use ($pendaftar, $payload): Pendaftar {
            $gelombangId = (int) ($payload['gelombang_ppdb_id'] ?? $pendaftar->gelombang_ppdb_id);
            $jenisPendaftaranId = (int) ($payload['jenis_pendaftaran_id'] ?? $pendaftar->jenis_pendaftaran_id);

            $gelombang = GelombangPpdb::query()->findOrFail($gelombangId);
            $jenisPendaftaran = JenisPendaftaran::query()
                ->whereKey($jenisPendaftaranId)
                ->where('is_active', true)
                ->firstOrFail();

            if (isset($payload['rombel_id'])) {
                $rombel = Rombel::query()->find($payload['rombel_id']);
                if ($rombel === null) {
                    throw ValidationException::withMessages([
                        'rombel_id' => ['Rombel tidak ditemukan.'],
                    ]);
                }

                $payload['kelas_id'] = $rombel->kelas_id;
            }

            $kelasId = $payload['kelas_id'] ?? $pendaftar->kelas_id;

            if (strtoupper((string) $jenisPendaftaran->kode) === 'PINDAHAN' && empty($kelasId)) {
                throw ValidationException::withMessages([
                    'kelas_id' => ['Kelas tujuan wajib diisi untuk jenis pendaftaran pindahan.'],
                ]);
            }

            if (($payload['asal_sekolah_tipe'] ?? $pendaftar->asal_sekolah_tipe) === 'almultazam') {
                $payload['asal_sekolah_lainnya'] = null;
            }

            $sdmStatus = (string) ($payload['sdm_status'] ?? ($pendaftar->sdm_status ?? ($pendaftar->is_sdm_almultazam ? 'ya' : 'tidak')));
            $sdmStatus = in_array($sdmStatus, ['ya', 'tidak', 'lainnya'], true) ? $sdmStatus : 'tidak';
            $payload['sdm_status'] = $sdmStatus;
            $payload['is_sdm_almultazam'] = $sdmStatus === 'ya';
            $isSdm = (bool) $payload['is_sdm_almultazam'];
            if (! $isSdm) {
                $payload['sdm_unit_kerja'] = null;
            }

            $pendaftar->update([
                ...$payload,
                'tahun_ajaran_id' => $gelombang->tahun_ajaran_id,
                'is_sdm_almultazam' => (bool) ($payload['is_sdm_almultazam'] ?? $pendaftar->is_sdm_almultazam),
                'sdm_status' => (string) ($payload['sdm_status'] ?? ($pendaftar->sdm_status ?? 'tidak')),
            ]);

            if (isset($payload['nama_lengkap']) && $pendaftar->user) {
                $pendaftar->user->update(['name' => $payload['nama_lengkap']]);
            }

            return $pendaftar->refresh()->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'rombel', 'jenisPendaftaran', 'user']);
        });
    }

    /**
     * Delete pendaftar and related account.
     */
    public function delete(Pendaftar $pendaftar): void
    {
        DB::transaction(function () use ($pendaftar): void {
            if ($pendaftar->user) {
                $pendaftar->user->delete();

                return;
            }

            $pendaftar->delete();
        });
    }

    /**
     * Update status pembayaran pendaftar.
     */
    public function updatePaymentStatus(Pendaftar $pendaftar, string $statusPembayaran, ?int $actorUserId = null): Pendaftar
    {
        $previousStatus = (string) $pendaftar->status_pembayaran;

        $pendaftar->update([
            'status_pembayaran' => $statusPembayaran,
        ]);

        $refreshed = $pendaftar->refresh()->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'jenisPendaftaran', 'user']);
        $this->dispatchPaymentStatusNotification($refreshed, $previousStatus, $statusPembayaran, $actorUserId);

        return $refreshed;
    }

    /**
     * Update status seleksi pendaftar.
     */
    public function updateSelectionStatus(Pendaftar $pendaftar, string $statusSeleksi): Pendaftar
    {
        $previousStatus = (string) $pendaftar->status_seleksi;

        $pendaftar->update([
            'status_seleksi' => $statusSeleksi,
        ]);

        $refreshed = $pendaftar->refresh()->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'jenisPendaftaran', 'user']);
        $this->dispatchSelectionStatusNotification($refreshed, $previousStatus, $statusSeleksi);

        return $refreshed;
    }

    /**
     * Assign or revoke siswa role from linked account.
     */
    public function setStudentRole(Pendaftar $pendaftar, bool $isStudent): Pendaftar
    {
        if (! $pendaftar->user) {
            throw ValidationException::withMessages([
                'user' => ['Akun user pendaftar tidak ditemukan.'],
            ]);
        }

        $pendaftar->user->update([
            'role' => $isStudent ? 'siswa' : 'pendaftar',
        ]);

        return $pendaftar->refresh()->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'jenisPendaftaran', 'user']);
    }

    /**
     * Set kebijakan biaya fleksibel untuk pendaftar.
     */
    public function setBiayaKebijakan(
        Pendaftar $pendaftar,
        string $paymentMode,
        ?float $manualNominal,
        ?string $catatan,
        ?int $actorUserId = null,
    ): Pendaftar {
        $isNormalMode = $paymentMode === 'normal';
        $isManualMode = $paymentMode === 'kebijakan_midtrans_manual';

        $pendaftar->update([
            'payment_mode' => $paymentMode,
            'biaya_kebijakan_nominal' => $isManualMode ? $manualNominal : null,
            'biaya_kebijakan_catatan' => $isNormalMode ? null : $catatan,
            'biaya_kebijakan_set_by' => $actorUserId,
            'biaya_kebijakan_set_at' => now(),
        ]);

        return $pendaftar->refresh()->load(['tahunAjaran', 'gelombangPpdb', 'kelas', 'jenisPendaftaran', 'user']);
    }

    private function dispatchPaymentStatusNotification(
        Pendaftar $pendaftar,
        string $previousStatus,
        string $currentStatus,
        ?int $actorUserId = null,
    ): void
    {
        if ($previousStatus === $currentStatus) {
            return;
        }

        $statusLabel = match ($currentStatus) {
            'sudah_bayar' => 'Sudah Bayar',
            'gagal' => 'Gagal',
            default => 'Belum Bayar',
        };

        if ($pendaftar->user_id) {
            $this->fcmNotificationDispatcher->dispatchToUsers(
                [(int) $pendaftar->user_id],
                [
                    'title' => 'Update Status Pembayaran',
                    'body' => "Status pembayaran Anda berubah menjadi {$statusLabel}.",
                ],
                [
                    'category' => 'ppdb_payment_status',
                    'status' => $currentStatus,
                    'url' => '/user/dashboard',
                ],
            );
        }

        $adminUserIds = $this->adminUserIds($actorUserId);
        if ($adminUserIds === []) {
            return;
        }

        $namaPendaftar = (string) ($pendaftar->nama_lengkap ?? 'Pendaftar');
        $nomorPendaftaran = (string) ($pendaftar->nomor_pendaftaran ?? '-');

        $this->fcmNotificationDispatcher->dispatchToUsers(
            $adminUserIds,
            [
                'title' => 'Status Pembayaran Diubah',
                'body' => "{$namaPendaftar} ({$nomorPendaftaran}) diubah ke {$statusLabel}.",
            ],
            [
                'category' => 'ppdb_payment_status_admin',
                'status' => $currentStatus,
                'pendaftar_id' => (int) $pendaftar->id,
                'nomor_pendaftaran' => $nomorPendaftaran,
                'url' => '/',
            ],
        );
    }

    private function dispatchSelectionStatusNotification(Pendaftar $pendaftar, string $previousStatus, string $currentStatus): void
    {
        if ($previousStatus === $currentStatus || ! $pendaftar->user_id) {
            return;
        }

        $statusLabel = match ($currentStatus) {
            'submit' => 'Submit',
            'verifikasi' => 'Verifikasi',
            'lulus' => 'Lulus',
            'tidak_lulus' => 'Tidak Lulus',
            default => 'Draft',
        };

        $this->fcmNotificationDispatcher->dispatchToUsers(
            [(int) $pendaftar->user_id],
            [
                'title' => 'Update Status Seleksi',
                'body' => "Status seleksi Anda berubah menjadi {$statusLabel}.",
            ],
            [
                'category' => 'ppdb_selection_status',
                'status' => $currentStatus,
                'url' => '/user/dashboard',
            ],
        );
    }

    /**
     * @return array<int, int>
     */
    private function adminUserIds(?int $excludeUserId = null): array
    {
        return User::query()
            ->where('is_active', true)
            ->where(function ($query): void {
                $query->whereNull('role')
                    ->orWhere('role', '!=', 'pendaftar');
            })
            ->when(
                $excludeUserId !== null && $excludeUserId > 0,
                fn ($query) => $query->where('id', '!=', $excludeUserId),
            )
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();
    }

    private function buildUsiaLabel(Pendaftar $pendaftar): string
    {
        $tanggalLahir = $pendaftar->tanggal_lahir;

        if ($tanggalLahir === null) {
            return '-';
        }

        $lahir = CarbonImmutable::parse((string) $tanggalLahir)->startOfDay();
        $today = CarbonImmutable::today();

        if ($lahir->greaterThan($today)) {
            return '-';
        }

        $diff = $lahir->diff($today);

        return sprintf('%d th %d bln', $diff->y, $diff->m);
    }
}
