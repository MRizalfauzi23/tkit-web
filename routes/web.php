<?php

use App\Models\GelombangPpdb;
use App\Models\JenisPendaftaran;
use App\Models\Kelas;
use App\Models\Rombel;
use App\Models\AngketForm;
use App\Models\AngketPertanyaan;
use App\Models\AngketPendaftarSession;
use App\Models\EraportIndikator;
use App\Models\EraportObservasi;
use App\Models\EraportRaport;
use App\Models\PembayaranSeleksi;
use App\Models\Pendaftar;
use App\Models\TahunAjaran;
use App\Models\WebsiteFacility;
use App\Models\WebsiteGallery;
use App\Models\WebsiteRegistrationInfo;
use App\Models\WebsiteTestimonial;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use App\Services\SystemSettingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;
use Inertia\Inertia;

$buildEraportPrintPayload = function (EraportRaport $raport): array {
    $raport->loadMissing([
        'pendaftar:id,nomor_pendaftaran,nama_lengkap',
        'tahunAjaran:id,kode,nama',
        'kelas:id,kode,nama',
        'details.indikator:id,eraport_aspek_id,kode,kelompok,semester,urutan,urutan_cetak,kategori,sub_tahap,indikator',
        'details.indikator.aspek:id,kode,nama,render_mode',
        'details.skalaCapaian:id,kode,nama',
    ]);

    $detailIndikators = $raport->details
        ->pluck('indikator')
        ->filter()
        ->values();
    $kelompokFromDetails = $detailIndikators->pluck('kelompok')->filter()->first();
    $kelasKode = strtolower(str_replace(['-', ' '], '_', (string) ($raport->kelas?->kode ?? '')));
    $kelompokFromKelas = in_array($kelasKode, ['tk_a', 'tka'], true)
        ? 'tk_a'
        : (in_array($kelasKode, ['tk_b', 'tkb'], true) ? 'tk_b' : null);
    $kelompok = $kelompokFromDetails ?: $kelompokFromKelas;

    if ($detailIndikators->isNotEmpty()) {
        $indikators = $detailIndikators
            ->unique('id')
            ->sortBy([
                ['urutan_cetak', 'asc'],
                ['urutan', 'asc'],
                ['id', 'asc'],
            ])
            ->values();
    } else {
        $indikators = EraportIndikator::query()
            ->with('aspek:id,kode,nama,render_mode')
            ->when(
                $kelompok !== null,
                fn ($query) => $query->where('kelompok', (string) $kelompok)
            )
            ->where(function ($query) use ($raport): void {
                $query->whereNull('semester')
                    ->orWhere('semester', (int) $raport->semester);
            })
            ->orderBy('urutan_cetak')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get();
    }

    return [
        'raport' => $raport,
        'indikators' => $indikators,
        'kelompok' => $kelompok,
        'print_settings' => app(SystemSettingService::class)->getEraportPrintSettings(),
    ];
};

Route::get('/firebase-messaging-sw.js', function (SystemSettingService $systemSettingService) {
    $fcm = $systemSettingService->getFcmSettingsForClient();
    $fcmConfig = [
        'apiKey' => (string) ($fcm['api_key'] ?? ''),
        'authDomain' => (string) ($fcm['auth_domain'] ?? ''),
        'projectId' => (string) ($fcm['project_id'] ?? ''),
        'messagingSenderId' => (string) ($fcm['messaging_sender_id'] ?? ''),
        'appId' => (string) ($fcm['app_id'] ?? ''),
    ];

    return response()
        ->view('firebase-messaging-sw', [
            'fcmEnabled' => (bool) ($fcm['enabled'] ?? false),
            'fcmConfig' => $fcmConfig,
        ])
        ->header('Content-Type', 'application/javascript; charset=UTF-8')
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
});

Route::get('/', function (SystemSettingService $systemSettingService) {
    $websiteSettings = $systemSettingService->getWebsiteSettings();

    $registrationInfos = WebsiteRegistrationInfo::query()
        ->where('is_active', true)
        ->orderBy('display_order')
        ->orderByDesc('id')
        ->get([
            'id',
            'title',
            'subtitle',
            'point_1',
            'point_2',
            'point_3',
            'image_url',
            'display_order',
        ]);

    $testimonials = WebsiteTestimonial::query()
        ->where('is_active', true)
        ->orderBy('display_order')
        ->orderByDesc('id')
        ->get([
            'id',
            'name',
            'role',
            'quote',
            'image_url',
            'display_order',
        ]);

    $facilities = WebsiteFacility::query()
        ->where('is_active', true)
        ->orderBy('display_order')
        ->orderByDesc('id')
        ->get([
            'id',
            'title',
            'description',
            'image_url',
            'detail_url',
            'display_order',
        ]);

    $galleries = WebsiteGallery::query()
        ->where('is_active', true)
        ->orderBy('display_order')
        ->orderByDesc('id')
        ->get([
            'id',
            'image_url',
            'alt_text',
            'display_order',
        ]);

    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
        'website' => [
            'settings' => $websiteSettings,
            'registration_infos' => $registrationInfos,
            'testimonials' => $testimonials,
            'facilities' => $facilities,
            'galleries' => $galleries,
        ],
    ]);
})->name('home');

Route::middleware('guest')->get('/admin/login', function (Request $request) {
    return Inertia::render('auth/login', [
        'canResetPassword' => Features::enabled(Features::resetPasswords()),
        'canRegister' => Features::enabled(Features::registration()),
        'status' => $request->session()->get('status'),
    ]);
})->name('admin.login');

Route::get('/pendaftaran', function () {
    $today = now()->toDateString();

    $activeTahunAjaran = TahunAjaran::query()
        ->where('is_active', true)
        ->orderByDesc('id')
        ->first(['id', 'kode', 'nama']);

    $gelombangPpdbOptions = GelombangPpdb::query()
        ->where('is_active', true)
        ->whereDate('tanggal_mulai', '<=', $today)
        ->whereDate('tanggal_selesai', '>=', $today)
        ->when(
            $activeTahunAjaran !== null,
            fn ($query) => $query->where('tahun_ajaran_id', $activeTahunAjaran->id)
        )
        ->orderBy('tanggal_mulai')
        ->get(['id', 'kode', 'nama', 'tanggal_mulai', 'tanggal_selesai']);

    $jenisPendaftaranOptions = JenisPendaftaran::query()
        ->where('is_active', true)
        ->orderBy('nama')
        ->get(['id', 'kode', 'nama']);

$kelasOptions = Kelas::query()
        ->where('is_active', true)
        ->orderBy('urutan')
        ->orderBy('nama')
        ->get(['id', 'kode', 'nama']);

    $rombelOptions = Rombel::query()
        ->where('is_active', true)
        ->orderBy('urutan')
        ->orderBy('nama')
        ->get(['id', 'kode', 'nama']);

    return Inertia::render('pendaftaran', [
        'activeTahunAjaran' => $activeTahunAjaran,
        'gelombangPpdbOptions' => $gelombangPpdbOptions,
        'jenisPendaftaranOptions' => $jenisPendaftaranOptions,
        'kelasOptions' => $kelasOptions,
        'rombelOptions' => $rombelOptions,
    ]);
})->name('pendaftaran');

Route::redirect('/user', '/login')->name('user.login');
Route::middleware(['auth'])->get('/user/dashboard', function (Request $request) {
    $user = $request->user();

    abort_if(($user?->role ?? null) !== 'pendaftar', 403);

    $pendaftar = $user?->pendaftar()->first([
        'id',
        'nomor_pendaftaran',
        'nama_lengkap',
        'password_plaintext',
        'status_pembayaran',
        'status_seleksi',
    ]);

    abort_if($pendaftar === null, 404);

    $angketSession = AngketPendaftarSession::query()
        ->where('pendaftar_id', $pendaftar->id)
        ->orderByDesc('id')
        ->first(['status_angket', 'is_locked', 'submitted_at']);

    $observasiItems = EraportObservasi::query()
        ->with(['guru:id,name'])
        ->where('pendaftar_id', $pendaftar->id)
        ->orderByDesc('tanggal_observasi')
        ->orderByDesc('id')
        ->limit(5)
        ->get([
            'id',
            'pendaftar_id',
            'guru_id',
            'tanggal_observasi',
            'catatan',
            'bukti_url',
        ])
        ->map(fn (EraportObservasi $observasi): array => [
            'id' => $observasi->id,
            'tanggal_observasi' => $observasi->tanggal_observasi?->toDateString(),
            'catatan' => (string) $observasi->catatan,
            'bukti_url' => $observasi->bukti_url,
            'guru' => $observasi->guru ? [
                'id' => $observasi->guru->id,
                'name' => $observasi->guru->name,
            ] : null,
        ])
        ->values();

    return Inertia::render('user/dashboard', [
        'pendaftar' => $pendaftar,
        'portalAccount' => [
            'username' => $user?->username,
            'password' => $pendaftar->password_plaintext,
        ],
        'angket' => $angketSession ? [
            'status_angket' => $angketSession->status_angket,
            'is_locked' => (bool) $angketSession->is_locked,
            'submitted_at' => $angketSession->submitted_at?->toISOString(),
        ] : null,
        'observasi' => $observasiItems,
    ]);
})->name('user.dashboard');

Route::middleware(['auth'])->get('/user/angket', function (Request $request) {
    $user = $request->user();

    abort_if(($user?->role ?? null) !== 'pendaftar', 403);

    $pendaftar = $user?->pendaftar()->first(['id', 'nomor_pendaftaran', 'nama_lengkap', 'status_pembayaran', 'status_seleksi']);

    abort_if($pendaftar === null, 404);
    abort_if($pendaftar->status_pembayaran !== 'sudah_bayar', 403);

    $form = AngketForm::query()
        ->where('is_active', true)
        ->orderByDesc('versi')
        ->orderByDesc('id')
        ->with([
            'sections' => fn ($query) => $query
                ->where('is_active', true)
                ->orderBy('urutan')
                ->with([
                    'pertanyaans' => fn ($pertanyaanQuery) => $pertanyaanQuery
                        ->where('is_active', true)
                        ->orderBy('urutan'),
                ]),
        ])
        ->first(['id', 'kode', 'nama', 'deskripsi', 'versi']);

    $session = $form
        ? AngketPendaftarSession::query()
            ->with(['drafts' => fn ($query) => $query->select([
                'id',
                'angket_pendaftar_session_id',
                'angket_pertanyaan_id',
                'jawaban_value',
                'jawaban_json',
                'followup_value',
            ])])
            ->where('pendaftar_id', $pendaftar->id)
            ->where('angket_form_id', $form->id)
            ->first(['id', 'pendaftar_id', 'angket_form_id', 'status_angket', 'is_locked', 'started_at', 'last_activity_at', 'submitted_at'])
        : null;

    return Inertia::render('user/angket', [
        'pendaftar' => $pendaftar,
        'form' => $form,
        'session' => $session,
    ]);
})->name('user.angket');

Route::middleware(['auth'])->get('/user/raport', function (Request $request) {
    $user = $request->user();

    abort_if(($user?->role ?? null) !== 'pendaftar', 403);

    $pendaftar = $user?->pendaftar()->first(['id', 'nomor_pendaftaran', 'nama_lengkap']);
    abort_if($pendaftar === null, 404);

    $raports = EraportRaport::query()
        ->where('pendaftar_id', $pendaftar->id)
        ->where('status', 'published')
        ->with([
            'tahunAjaran:id,kode,nama',
            'kelas:id,kode,nama',
            'details.indikator:id,eraport_aspek_id,kode,indikator',
            'details.indikator.aspek:id,kode,nama',
            'details.skalaCapaian:id,kode,nama',
        ])
        ->orderByDesc('tahun_ajaran_id')
        ->orderByDesc('semester')
        ->get();

    return Inertia::render('user/raport', [
        'pendaftar' => $pendaftar,
        'raports' => $raports,
    ]);
})->name('user.raport');

Route::middleware(['auth'])->get('/user/raport/{eraport_raport}/print', function (Request $request, EraportRaport $eraport_raport) use ($buildEraportPrintPayload) {
    $user = $request->user();

    abort_if(($user?->role ?? null) !== 'pendaftar', 403);

    $pendaftar = $user?->pendaftar()->first(['id', 'nomor_pendaftaran', 'nama_lengkap']);
    abort_if($pendaftar === null, 404);
    abort_if((int) $eraport_raport->pendaftar_id !== (int) $pendaftar->id, 403);
    abort_if((string) $eraport_raport->status !== 'published', 403);

    return Inertia::render('eraport/print-raport', [
        ...$buildEraportPrintPayload($eraport_raport),
        'back_url' => '/user/raport',
        'print_context' => 'user',
    ]);
})->name('user.raport.print');

Route::prefix('{current_team?}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () use ($buildEraportPrintPayload) {
        Route::get('dashboard', function () {
            $today = now()->toDateString();
            $startOfWeek = now()->startOfWeek();
            $startOfLastWeek = now()->copy()->subWeek()->startOfWeek();
            $endOfLastWeek = $startOfWeek->copy()->subSecond();

            $activeTahunAjaran = TahunAjaran::query()
                ->where('is_active', true)
                ->orderByDesc('id')
                ->first(['id', 'kode', 'nama']);

            $activeGelombang = GelombangPpdb::query()
                ->where('is_active', true)
                ->whereDate('tanggal_mulai', '<=', $today)
                ->whereDate('tanggal_selesai', '>=', $today)
                ->when(
                    $activeTahunAjaran !== null,
                    fn ($query) => $query->where('tahun_ajaran_id', $activeTahunAjaran->id)
                )
                ->orderBy('tanggal_mulai')
                ->first(['id', 'kode', 'nama', 'tanggal_mulai', 'tanggal_selesai']);

            $basePendaftarQuery = Pendaftar::query()
                ->when(
                    $activeTahunAjaran !== null,
                    fn ($query) => $query->where('tahun_ajaran_id', $activeTahunAjaran->id)
                )
                ->when(
                    $activeGelombang !== null,
                    fn ($query) => $query->where('gelombang_ppdb_id', $activeGelombang->id)
                );

            $totalPendaftar = (clone $basePendaftarQuery)->count();
            $pendaftarBaruMingguIni = (clone $basePendaftarQuery)
                ->where('created_at', '>=', $startOfWeek)
                ->count();

            $pendaftarBaruMingguLalu = (clone $basePendaftarQuery)
                ->whereBetween('created_at', [$startOfLastWeek, $endOfLastWeek])
                ->count();

            $sudahDiverifikasi = (clone $basePendaftarQuery)
                ->whereIn('status_seleksi', ['verifikasi', 'lulus', 'tidak_lulus'])
                ->count();

            $sudahDiverifikasiMingguLalu = (clone $basePendaftarQuery)
                ->whereIn('status_seleksi', ['verifikasi', 'lulus', 'tidak_lulus'])
                ->whereBetween('updated_at', [$startOfLastWeek, $endOfLastWeek])
                ->count();

            $pembayaranMasuk = PembayaranSeleksi::query()
                ->when(
                    $activeTahunAjaran !== null || $activeGelombang !== null,
                    function ($query) use ($activeTahunAjaran, $activeGelombang): void {
                        $query->whereHas('pendaftar', function ($pendaftarQuery) use ($activeTahunAjaran, $activeGelombang): void {
                            if ($activeTahunAjaran !== null) {
                                $pendaftarQuery->where('tahun_ajaran_id', $activeTahunAjaran->id);
                            }

                            if ($activeGelombang !== null) {
                                $pendaftarQuery->where('gelombang_ppdb_id', $activeGelombang->id);
                            }
                        });
                    }
                )
                ->where('status_pembayaran', 'lunas')
                ->sum('nominal_bayar');

            $pembayaranMasukMingguLalu = PembayaranSeleksi::query()
                ->when(
                    $activeTahunAjaran !== null || $activeGelombang !== null,
                    function ($query) use ($activeTahunAjaran, $activeGelombang): void {
                        $query->whereHas('pendaftar', function ($pendaftarQuery) use ($activeTahunAjaran, $activeGelombang): void {
                            if ($activeTahunAjaran !== null) {
                                $pendaftarQuery->where('tahun_ajaran_id', $activeTahunAjaran->id);
                            }

                            if ($activeGelombang !== null) {
                                $pendaftarQuery->where('gelombang_ppdb_id', $activeGelombang->id);
                            }
                        });
                    }
                )
                ->where('status_pembayaran', 'lunas')
                ->whereBetween('updated_at', [$startOfLastWeek, $endOfLastWeek])
                ->sum('nominal_bayar');

            $totalLulus = (clone $basePendaftarQuery)
                ->where('status_seleksi', 'lulus')
                ->count();

            $totalLulusMingguLalu = (clone $basePendaftarQuery)
                ->where('status_seleksi', 'lulus')
                ->whereBetween('updated_at', [$startOfLastWeek, $endOfLastWeek])
                ->count();

            $formatTrend = function (int|float $current, int|float $previous): string {
                if ((float) $previous <= 0.0) {
                    return $current > 0 ? '+100.0%' : '0.0%';
                }

                $percentage = (($current - $previous) / $previous) * 100;
                return sprintf('%+.1f%%', $percentage);
            };

            $formatCurrency = fn (int|float $value): string => 'Rp '.number_format((float) $value, 0, ',', '.');

            $registrationProgress = $totalPendaftar > 0
                ? (int) round(((clone $basePendaftarQuery)->whereIn('status_seleksi', ['submit', 'verifikasi', 'lulus', 'tidak_lulus'])->count() / $totalPendaftar) * 100)
                : 0;

            $verificationProgress = $totalPendaftar > 0
                ? (int) round(($sudahDiverifikasi / $totalPendaftar) * 100)
                : 0;

            $paymentProgress = $totalPendaftar > 0
                ? (int) round(((clone $basePendaftarQuery)->where('status_pembayaran', 'sudah_bayar')->count() / $totalPendaftar) * 100)
                : 0;

            $selectionSummary = (clone $basePendaftarQuery)
                ->selectRaw('status_seleksi, COUNT(*) as total')
                ->groupBy('status_seleksi')
                ->pluck('total', 'status_seleksi');

            $lineStartDate = now()->subDays(29)->startOfDay();
            $lineEndDate = now()->endOfDay();

            $pendaftarPerDay = (clone $basePendaftarQuery)
                ->whereBetween('created_at', [$lineStartDate, $lineEndDate])
                ->selectRaw('DATE(created_at) as tanggal, COUNT(*) as total')
                ->groupBy('tanggal')
                ->pluck('total', 'tanggal');

            $pembayaranPerDay = PembayaranSeleksi::query()
                ->when(
                    $activeTahunAjaran !== null || $activeGelombang !== null,
                    function ($query) use ($activeTahunAjaran, $activeGelombang): void {
                        $query->whereHas('pendaftar', function ($pendaftarQuery) use ($activeTahunAjaran, $activeGelombang): void {
                            if ($activeTahunAjaran !== null) {
                                $pendaftarQuery->where('tahun_ajaran_id', $activeTahunAjaran->id);
                            }

                            if ($activeGelombang !== null) {
                                $pendaftarQuery->where('gelombang_ppdb_id', $activeGelombang->id);
                            }
                        });
                    }
                )
                ->where('status_pembayaran', 'lunas')
                ->whereBetween('updated_at', [$lineStartDate, $lineEndDate])
                ->selectRaw('DATE(updated_at) as tanggal, COALESCE(SUM(nominal_bayar), 0) as total')
                ->groupBy('tanggal')
                ->pluck('total', 'tanggal');

            $lineChartLabels = collect(range(0, 29))
                ->map(fn (int $offset) => $lineStartDate->copy()->addDays($offset));

            $pendaftarLineChart = $lineChartLabels
                ->map(function ($date) use ($pendaftarPerDay): array {
                    $dateKey = $date->toDateString();

                    return [
                        'date' => $dateKey,
                        'label' => $date->translatedFormat('d M'),
                        'value' => (int) ($pendaftarPerDay[$dateKey] ?? 0),
                    ];
                })
                ->values();

            $pembayaranLineChart = $lineChartLabels
                ->map(function ($date) use ($pembayaranPerDay): array {
                    $dateKey = $date->toDateString();

                    return [
                        'date' => $dateKey,
                        'label' => $date->translatedFormat('d M'),
                        'value' => (int) ($pembayaranPerDay[$dateKey] ?? 0),
                    ];
                })
                ->values();

            $latestPendaftarActivities = (clone $basePendaftarQuery)
                ->latest('created_at')
                ->limit(4)
                ->get(['nama_lengkap', 'created_at'])
                ->map(function (Pendaftar $pendaftar): array {
                    return [
                        'title' => 'Pendaftar baru',
                        'detail' => "{$pendaftar->nama_lengkap} menyelesaikan registrasi.",
                        'status' => 'info',
                        'time' => $pendaftar->created_at?->format('H:i'),
                        'sort_time' => $pendaftar->created_at?->timestamp ?? 0,
                    ];
                });

            $latestPaymentActivities = PembayaranSeleksi::query()
                ->with('pendaftar:id,nama_lengkap')
                ->when(
                    $activeTahunAjaran !== null || $activeGelombang !== null,
                    function ($query) use ($activeTahunAjaran, $activeGelombang): void {
                        $query->whereHas('pendaftar', function ($pendaftarQuery) use ($activeTahunAjaran, $activeGelombang): void {
                            if ($activeTahunAjaran !== null) {
                                $pendaftarQuery->where('tahun_ajaran_id', $activeTahunAjaran->id);
                            }

                            if ($activeGelombang !== null) {
                                $pendaftarQuery->where('gelombang_ppdb_id', $activeGelombang->id);
                            }
                        });
                    }
                )
                ->latest('updated_at')
                ->limit(4)
                ->get(['pendaftar_id', 'status_pembayaran', 'nominal_bayar', 'updated_at'])
                ->map(function (PembayaranSeleksi $pembayaran): array {
                    $status = match ((string) $pembayaran->status_pembayaran) {
                        'lunas' => 'success',
                        'menunggu_verifikasi' => 'warning',
                        default => 'info',
                    };

                    $nominal = $pembayaran->nominal_bayar !== null
                        ? ' sebesar Rp '.number_format((float) $pembayaran->nominal_bayar, 0, ',', '.')
                        : '';

                    return [
                        'title' => 'Update pembayaran',
                        'detail' => ($pembayaran->pendaftar?->nama_lengkap ?? 'Pendaftar')." {$pembayaran->status_pembayaran}{$nominal}.",
                        'status' => $status,
                        'time' => $pembayaran->updated_at?->format('H:i'),
                        'sort_time' => $pembayaran->updated_at?->timestamp ?? 0,
                    ];
                });

            $recentActivities = $latestPendaftarActivities
                ->concat($latestPaymentActivities)
                ->sortByDesc('sort_time')
                ->take(6)
                ->values()
                ->map(fn (array $activity): array => [
                    'time' => $activity['time'],
                    'title' => $activity['title'],
                    'detail' => $activity['detail'],
                    'status' => $activity['status'],
                ]);

            return Inertia::render('dashboard', [
                'activePeriod' => $activeGelombang
                    ? "{$activeGelombang->nama} - ".($activeTahunAjaran?->nama ?? '-')
                    : ($activeTahunAjaran?->nama ?? 'Belum ada periode aktif'),
                'quickStats' => [
                    [
                        'title' => 'Pendaftar Baru',
                        'value' => number_format($pendaftarBaruMingguIni),
                        'trend' => $formatTrend($pendaftarBaruMingguIni, $pendaftarBaruMingguLalu),
                        'tone' => 'sky',
                    ],
                    [
                        'title' => 'Sudah Diverifikasi',
                        'value' => number_format($sudahDiverifikasi),
                        'trend' => $formatTrend($sudahDiverifikasi, $sudahDiverifikasiMingguLalu),
                        'tone' => 'emerald',
                    ],
                    [
                        'title' => 'Pembayaran Masuk',
                        'value' => $formatCurrency($pembayaranMasuk),
                        'trend' => $formatTrend($pembayaranMasuk, $pembayaranMasukMingguLalu),
                        'tone' => 'amber',
                    ],
                    [
                        'title' => 'Total Diterima',
                        'value' => number_format($totalLulus),
                        'trend' => $formatTrend($totalLulus, $totalLulusMingguLalu),
                        'tone' => 'indigo',
                    ],
                ],
                'phaseProgress' => [
                    [
                        'title' => 'Registrasi',
                        'progress' => $registrationProgress,
                        'tone' => 'sky',
                    ],
                    [
                        'title' => 'Verifikasi Berkas',
                        'progress' => $verificationProgress,
                        'tone' => 'emerald',
                    ],
                    [
                        'title' => 'Pembayaran Seleksi',
                        'progress' => $paymentProgress,
                        'tone' => 'amber',
                    ],
                ],
                'recentActivities' => $recentActivities,
                'totalPendaftar' => $totalPendaftar,
                'selectionSummary' => [
                    'draft' => (int) ($selectionSummary['draft'] ?? 0),
                    'submit' => (int) ($selectionSummary['submit'] ?? 0),
                    'verifikasi' => (int) ($selectionSummary['verifikasi'] ?? 0),
                    'lulus' => (int) ($selectionSummary['lulus'] ?? 0),
                    'tidak_lulus' => (int) ($selectionSummary['tidak_lulus'] ?? 0),
                ],
                'lineCharts' => [
                    'pendaftar_baru' => $pendaftarLineChart,
                    'pembayaran_masuk' => $pembayaranLineChart,
                ],
            ]);
        })->name('dashboard');

        Route::prefix('master')->group(function (): void {
            Route::inertia('tahun-ajaran', 'master/data-tahun-ajaran')->name('master.tahun-ajaran');
            Route::get('setting-midtrans', function (SystemSettingService $systemSettingService) {
                return Inertia::render('master/setting-midtrans', [
                    'midtrans' => [
                        ...$systemSettingService->getMidtransSettingsForAdmin(),
                        'notification_url' => url('/api/v1/ppdb/payments/midtrans/notification'),
                    ],
                ]);
            })->name('master.setting-midtrans');
            Route::get('setting-fcm', function (SystemSettingService $systemSettingService) {
                return Inertia::render('master/setting-fcm', [
                    'fcm_setting' => $systemSettingService->getFcmSettingsForAdmin(),
                ]);
            })->name('master.setting-fcm');
            Route::get('setting-eraport', function (SystemSettingService $systemSettingService) {
                return Inertia::render('master/setting-eraport', [
                    'eraport_setting' => $systemSettingService->getEraportPrintSettings(),
                ]);
            })->name('master.setting-eraport');
            Route::get('data-sekolah', function (SystemSettingService $systemSettingService) {
                return Inertia::render('master/data-sekolah', [
                    'school_profile' => $systemSettingService->getSchoolProfileSettings(),
                ]);
            })->name('master.data-sekolah');
            Route::get('website/setting', function (SystemSettingService $systemSettingService) {
                return Inertia::render('master/website-setting', [
                    'website_setting' => $systemSettingService->getWebsiteSettings(),
                ]);
            })->name('master.website.setting');
            Route::inertia('website/informasi-pendaftaran', 'master/website-registration-info')
                ->name('master.website.registration-info');
            Route::inertia('website/testimoni', 'master/website-testimonials')
                ->name('master.website.testimonials');
            Route::inertia('website/sarana-prasarana', 'master/website-facilities')
                ->name('master.website.facilities');
            Route::inertia('website/galeri-sekolah', 'master/website-galleries')
                ->name('master.website.galleries');

            Route::inertia('kelas', 'master/data-kelas')->name('master.kelas');
            Route::inertia('rombel', 'master/data-rombel')->name('master.rombel');
            Route::inertia('jenis-pembayaran', 'master/data-jenis-pembayaran')->name('master.jenis-pembayaran');
            Route::inertia('jenis-pendaftaran', 'master/data-jenis-pendaftaran')->name('master.jenis-pendaftaran');
            Route::inertia('gelombang-ppdb', 'master/data-gelombang-ppdb')->name('master.gelombang-ppdb');
            Route::inertia('tahap', 'master/data-tahap')->name('master.tahap');
            Route::inertia('surat', 'master/data-surat')->name('master.surat');
            Route::inertia('biaya', 'master/data-biaya')->name('master.biaya');
            Route::inertia('roles', 'master/data-roles')
                ->middleware('permission:access.roles')
                ->name('master.roles');
            Route::inertia('permissions', 'master/data-permissions')
                ->middleware('permission:access.permissions')
                ->name('master.permissions');
            Route::inertia('users', 'master/data-users')
                ->middleware('permission:access.users')
                ->name('master.users');

            Route::prefix('angket')->group(function (): void {
                Route::inertia('forms', 'master/data-angket-forms')->name('master.angket.forms');
                Route::inertia('sections', 'master/data-angket-sections')->name('master.angket.sections');
                Route::inertia('pertanyaans', 'master/data-angket-pertanyaans')->name('master.angket.pertanyaans');
                Route::get('pertanyaans/{angket_pertanyaan}/builder', function (string $current_team, AngketPertanyaan $angket_pertanyaan) {
                    return Inertia::render('master/data-angket-bank-soal-builder', [
                        'bankSoalId' => $angket_pertanyaan->id,
                    ]);
                })->name('master.angket.pertanyaans.builder');
            });
        });

        Route::prefix('prs')->group(function (): void {
            Route::inertia('data-prs', 'prs/data-prs')->name('prs.data-prs');
            Route::inertia('data-siswa', 'prs/data-siswa')->name('prs.data-siswa');
            Route::get('data-prs/{pendaftar}', function (string $current_team, Pendaftar $pendaftar) {
                return Inertia::render('prs/data-prs-detail', [
                    'pendaftarId' => $pendaftar->id,
                ]);
            })->name('prs.data-prs.detail');
            Route::get('data-angket/{session}', function (string $current_team, Request $request, int $session) {
                return Inertia::render('prs/data-angket-detail', [
                    'sessionId' => $session,
                    'backStatus' => (string) $request->query('status', 'sudah_lengkap'),
                ]);
            })->name('prs.data-angket.detail');
            Route::inertia('data-angket', 'prs/data-angket')->name('prs.data-angket');
        });

        Route::prefix('eraport')->group(function () use ($buildEraportPrintPayload): void {
            Route::middleware('permission:eraport.master.manage')->group(function (): void {
                Route::inertia('aspeks', 'eraport/data-aspeks')->name('eraport.aspeks');
                Route::inertia('indikators', 'eraport/data-indikators')->name('eraport.indikators');
                Route::inertia('skala-capaians', 'eraport/data-skala-capaians')->name('eraport.skala-capaians');
            });

            Route::middleware('permission:eraport.observasi.manage')->group(function (): void {
                Route::inertia('observasis', 'eraport/data-observasis')->name('eraport.observasis');
                Route::inertia('daily-assessments', 'eraport/data-daily-assessments')->name('eraport.daily-assessments');
                Route::inertia('daily-assessments/matrix', 'eraport/data-daily-assessment-matrix')->name('eraport.daily-assessments.matrix');
            });

            Route::middleware('permission:eraport.raport.manage|eraport.raport.validate|eraport.raport.publish')
                ->group(function () use ($buildEraportPrintPayload): void {
                    Route::inertia('raports', 'eraport/data-raports')->name('eraport.raports');
                    Route::get('raports/{eraport_raport}/print', function (string $current_team, EraportRaport $eraport_raport) use ($buildEraportPrintPayload) {
                        return Inertia::render('eraport/print-raport', [
                            ...$buildEraportPrintPayload($eraport_raport),
                            'back_url' => "/{$current_team}/eraport/raports",
                            'print_context' => 'admin',
                        ]);
                    })->name('eraport.raports.print');
                });
        });
    });

Route::middleware(['auth'])->group(function () {
    Route::get('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
});

require __DIR__.'/settings.php';
