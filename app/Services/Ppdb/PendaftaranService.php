<?php

namespace App\Services\Ppdb;

use App\Models\GelombangPpdb;
use App\Models\JenisPendaftaran;
use App\Models\Pendaftar;
use App\Models\Rombel;
use App\Models\TahunAjaran;
use App\Models\User;
use App\Services\Notification\FcmNotificationDispatcher;
use App\Services\Master\NomorPendaftaranService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PendaftaranService
{
    public function __construct(
        private readonly NomorPendaftaranService $nomorPendaftaranService,
        private readonly FcmNotificationDispatcher $fcmNotificationDispatcher,
    ) {}

    /**
     * Submit pendaftaran baru dan otomatis membuat akun user.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function submit(array $payload): array
    {
        return DB::transaction(function () use ($payload): array {
            $tahunAjaran = TahunAjaran::query()
                ->where('is_active', true)
                ->orderByDesc('id')
                ->first();

            if ($tahunAjaran === null) {
                throw ValidationException::withMessages([
                    'tahun_ajaran' => ['Tahun ajaran aktif tidak ditemukan.'],
                ]);
            }

            $gelombang = GelombangPpdb::query()->find($payload['gelombang_ppdb_id']);

            if ($gelombang === null) {
                throw ValidationException::withMessages([
                    'gelombang_ppdb_id' => ['Gelombang PPDB tidak ditemukan.'],
                ]);
            }

            if ((int) $gelombang->tahun_ajaran_id !== (int) $tahunAjaran->id) {
                throw ValidationException::withMessages([
                    'gelombang_ppdb_id' => ['Gelombang PPDB tidak sesuai dengan tahun ajaran aktif.'],
                ]);
            }

            $rombel = Rombel::query()->whereKey($payload['rombel_id'])->first();
            if ($rombel === null) {
                throw ValidationException::withMessages([
                    'rombel_id' => ['Rombel tidak ditemukan atau tidak aktif.'],
                ]);
            }

            $payload['kelas_id'] = $rombel->kelas_id;
            $payload['rombel_id'] = $rombel->id;

            $jenisPendaftaran = JenisPendaftaran::query()
                ->where('is_active', true)
                ->orderBy('id')
                ->first();

            if ($jenisPendaftaran === null) {
                throw ValidationException::withMessages([
                    'jenis_pendaftaran_id' => ['Jenis pendaftaran aktif tidak ditemukan.'],
                ]);
            }

            $payload['jenis_pendaftaran_id'] = $jenisPendaftaran->id;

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

            $nomorPendaftaran = $this->nomorPendaftaranService->generate($tahunAjaran->id, $jenisPendaftaran);
            $generatedEmail = Str::lower($nomorPendaftaran).'@ppdb.local';

            $lastUsername = User::query()
                ->where('username', 'like', 'PRSB%')
                ->lockForUpdate()
                ->orderByDesc('username')
                ->value('username');

            $nextNumber = 1;
            if ($lastUsername !== null && preg_match('/^PRSB(\d+)$/', $lastUsername, $matches)) {
                $nextNumber = (int) $matches[1] + 1;
            }

            $generatedUsername = sprintf('PRSB%03d', $nextNumber);
            $plainPassword = str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);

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
                'tahun_ajaran_id' => $tahunAjaran->id,
                'nomor_pendaftaran' => $nomorPendaftaran,
                'password_plaintext' => $plainPassword,
                'status_seleksi' => 'submit',
                'status_pembayaran' => 'belum_bayar',
                'payment_mode' => ($payload['sdm_status'] ?? 'tidak') === 'lainnya'
                    ? 'kebijakan_midtrans_manual'
                    : 'normal',
                'biaya_kebijakan_nominal' => null,
                'is_sdm_almultazam' => (bool) ($payload['is_sdm_almultazam'] ?? false),
                'sdm_status' => (string) ($payload['sdm_status'] ?? 'tidak'),
            ])->load([
                'tahunAjaran',
                'gelombangPpdb',
                'kelas',
                'jenisPendaftaran',
                'user',
            ]);

            $this->dispatchNewRegistrationNotification($pendaftar);

            return [
                'pendaftar' => $pendaftar,
                'akun' => [
                    'username' => $generatedUsername,
                    'email' => $generatedEmail,
                    'password' => $plainPassword,
                ],
            ];
        });
    }

    private function dispatchNewRegistrationNotification(Pendaftar $pendaftar): void
    {
        $adminUserIds = $this->adminUserIds();
        if ($adminUserIds === []) {
            return;
        }

        $this->fcmNotificationDispatcher->dispatchToUsers(
            $adminUserIds,
            [
                'title' => 'Pendaftar Baru Masuk',
                'body' => "{$pendaftar->nama_lengkap} ({$pendaftar->nomor_pendaftaran}) baru saja mendaftar.",
            ],
            [
                'category' => 'ppdb_new_registration',
                'pendaftar_id' => (int) $pendaftar->id,
                'nomor_pendaftaran' => (string) $pendaftar->nomor_pendaftaran,
                'url' => '/',
            ],
        );
    }

    /**
     * @return array<int, int>
     */
    private function adminUserIds(): array
    {
        return User::query()
            ->where('is_active', true)
            ->where(function ($query): void {
                $query->whereNull('role')
                    ->orWhere('role', '!=', 'pendaftar');
            })
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();
    }
}
