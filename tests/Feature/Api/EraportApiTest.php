<?php

use App\Models\EraportAspek;
use App\Models\EraportActivityLog;
use App\Models\EraportDailyAssessment;
use App\Models\EraportIndikator;
use App\Models\EraportSkalaCapaian;
use App\Models\GelombangPpdb;
use App\Models\JenisPendaftaran;
use App\Models\Kelas;
use App\Models\Pendaftar;
use App\Models\Permission;
use App\Models\Role;
use App\Models\TahunAjaran;
use App\Models\User;
use Database\Seeders\EraportMasterSeeder;
use Database\Seeders\MasterDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

function grantPermissions(User $user, array $permissionSlugs): void
{
    $role = Role::query()->firstOrCreate(
        ['slug' => 'qa-tester'],
        ['name' => 'QA Tester', 'description' => 'Role for automated tests'],
    );

    $permissionIds = collect($permissionSlugs)
        ->map(function (string $slug): int {
            return Permission::query()->firstOrCreate(
                ['slug' => $slug],
                ['name' => $slug],
            )->id;
        })
        ->all();

    $role->permissions()->syncWithoutDetaching($permissionIds);
    $user->roles()->syncWithoutDetaching([$role->id]);
}

function createPendaftarForEraport(): Pendaftar
{
    $studentUser = User::factory()->create([
        'role' => 'pendaftar',
    ]);

    $tahunAjaran = TahunAjaran::query()->firstOrFail();
    $gelombang = GelombangPpdb::query()->firstOrFail();
    $kelas = Kelas::query()->firstOrFail();
    $jenisPendaftaran = JenisPendaftaran::query()->firstOrFail();

    return Pendaftar::query()->create([
        'user_id' => $studentUser->id,
        'tahun_ajaran_id' => $tahunAjaran->id,
        'gelombang_ppdb_id' => $gelombang->id,
        'kelas_id' => $kelas->id,
        'jenis_pendaftaran_id' => $jenisPendaftaran->id,
        'nomor_pendaftaran' => 'PRS-TEST-001',
        'status_seleksi' => 'draft',
        'status_pembayaran' => 'belum_bayar',
        'nama_lengkap' => 'Siswa Uji',
        'tempat_lahir' => 'Cirebon',
        'tanggal_lahir' => '2020-01-01',
        'jenis_kelamin' => 'L',
        'alamat' => 'Jl. Test',
        'asal_sekolah_tipe' => 'almultazam',
        'nama_ayah' => 'Ayah Test',
        'no_hp_ayah' => '081234567890',
        'nama_ibu' => 'Ibu Test',
        'no_hp_ibu' => '081234567891',
    ]);
}

test('eraport endpoint rejects user without permission', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/eraport/aspeks')
        ->assertForbidden()
        ->assertJson([
            'success' => false,
        ]);
});

test('eraport endpoint allows user with master permission', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.master.manage']);

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/eraport/aspeks')
        ->assertOk()
        ->assertJson([
            'success' => true,
        ]);
});

test('can sync default indikator via api for selected kelompok', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.master.manage']);

    Sanctum::actingAs($user);

    $this->postJson('/api/v1/eraport/indikators/sync-default', [
        'kelompok' => 'tk_a',
        'mode' => 'upsert',
    ])
        ->assertOk()
        ->assertJson([
            'success' => true,
            'data' => [
                'mode' => 'upsert',
            ],
        ]);

    expect(EraportIndikator::query()->where('kelompok', 'tk_a')->count())->toBeGreaterThan(0);
    expect(EraportIndikator::query()->where('kelompok', 'tk_b')->count())->toBe(0);
});

test('eraport master seeder provides default indikator data', function () {
    $this->seed(EraportMasterSeeder::class);

    expect(EraportIndikator::query()->count())->toBeGreaterThan(0);
    expect(EraportIndikator::query()->where('kelompok', 'tk_a')->count())->toBeGreaterThan(0);
    expect(EraportIndikator::query()->where('kelompok', 'tk_b')->count())->toBeGreaterThan(0);
});

test('can create raport and validate status via api', function () {
    $this->seed(MasterDataSeeder::class);
    $this->seed(EraportMasterSeeder::class);

    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, [
        'eraport.raport.manage',
        'eraport.raport.validate',
    ]);

    $pendaftar = createPendaftarForEraport();
    $indikator = EraportIndikator::query()->first();
    if ($indikator === null) {
        $aspek = EraportAspek::query()->firstOrCreate(
            ['kode' => 'NAP'],
            ['nama' => 'Nilai Agama dan Budi Pekerti', 'urutan' => 1],
        );
        $indikator = EraportIndikator::query()->create([
            'eraport_aspek_id' => $aspek->id,
            'kode' => 'NAP-1',
            'kelompok' => 'tk_b',
            'semester' => 1,
            'urutan' => 1,
            'indikator' => 'Mengenal doa harian sederhana',
            'is_active' => true,
        ]);
    }

    $skala = EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BSH'],
        [
            'nama' => 'Berkembang Sesuai Harapan',
            'urutan' => 3,
            'is_active' => true,
        ],
    );

    Sanctum::actingAs($user);

    $createResponse = $this->postJson('/api/v1/eraport/raports', [
        'pendaftar_id' => $pendaftar->id,
        'tahun_ajaran_id' => $pendaftar->tahun_ajaran_id,
        'kelas_id' => $pendaftar->kelas_id,
        'semester' => 1,
        'details' => [
            [
                'eraport_indikator_id' => $indikator->id,
                'eraport_skala_capaian_id' => $skala->id,
                'narasi' => 'Anak menunjukkan perkembangan yang baik.',
                'urutan' => 1,
            ],
        ],
    ]);

    $createResponse
        ->assertCreated()
        ->assertJson([
            'success' => true,
        ]);

    $raportId = $createResponse->json('data.id');

    $this->patchJson("/api/v1/eraport/raports/{$raportId}/status", [
        'status' => 'validated',
        'catatan_kepala_sekolah' => 'Lanjutkan ke tahap publish.',
    ])
        ->assertOk()
        ->assertJson([
            'success' => true,
            'data' => [
                'status' => 'validated',
            ],
        ]);

    $activityLog = EraportActivityLog::query()
        ->where('eraport_raport_id', $raportId)
        ->where('action', 'status_transition')
        ->latest('id')
        ->first();

    expect($activityLog)->not->toBeNull();
    expect($activityLog?->from_status)->toBe('draft');
    expect($activityLog?->to_status)->toBe('validated');
    expect($activityLog?->actor_id)->toBe($user->id);
});

test('cannot set raport status directly on create endpoint', function () {
    $this->seed(MasterDataSeeder::class);
    $this->seed(EraportMasterSeeder::class);

    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.raport.manage']);

    $pendaftar = createPendaftarForEraport();
    $indikator = EraportIndikator::query()->first();
    if ($indikator === null) {
        $aspek = EraportAspek::query()->firstOrCreate(
            ['kode' => 'NAP'],
            ['nama' => 'Nilai Agama dan Budi Pekerti', 'urutan' => 1],
        );
        $indikator = EraportIndikator::query()->create([
            'eraport_aspek_id' => $aspek->id,
            'kode' => 'NAP-1',
            'kelompok' => 'tk_b',
            'semester' => 1,
            'urutan' => 1,
            'indikator' => 'Mengenal doa harian sederhana',
            'is_active' => true,
        ]);
    }

    $skala = EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BSH'],
        [
            'nama' => 'Berkembang Sesuai Harapan',
            'urutan' => 3,
            'is_active' => true,
        ],
    );

    Sanctum::actingAs($user);

    $this->postJson('/api/v1/eraport/raports', [
        'pendaftar_id' => $pendaftar->id,
        'tahun_ajaran_id' => $pendaftar->tahun_ajaran_id,
        'kelas_id' => $pendaftar->kelas_id,
        'semester' => 1,
        'status' => 'published',
        'details' => [
            [
                'eraport_indikator_id' => $indikator->id,
                'eraport_skala_capaian_id' => $skala->id,
                'narasi' => 'Anak menunjukkan perkembangan yang baik.',
                'urutan' => 1,
            ],
        ],
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['status']);
});

test('cannot publish raport directly from draft', function () {
    $this->seed(MasterDataSeeder::class);
    $this->seed(EraportMasterSeeder::class);

    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, [
        'eraport.raport.manage',
        'eraport.raport.publish',
    ]);

    $pendaftar = createPendaftarForEraport();
    $indikator = EraportIndikator::query()->first();
    if ($indikator === null) {
        $aspek = EraportAspek::query()->firstOrCreate(
            ['kode' => 'NAP'],
            ['nama' => 'Nilai Agama dan Budi Pekerti', 'urutan' => 1],
        );
        $indikator = EraportIndikator::query()->create([
            'eraport_aspek_id' => $aspek->id,
            'kode' => 'NAP-1',
            'kelompok' => 'tk_b',
            'semester' => 1,
            'urutan' => 1,
            'indikator' => 'Mengenal doa harian sederhana',
            'is_active' => true,
        ]);
    }

    $skala = EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BSH'],
        [
            'nama' => 'Berkembang Sesuai Harapan',
            'urutan' => 3,
            'is_active' => true,
        ],
    );

    Sanctum::actingAs($user);

    $createResponse = $this->postJson('/api/v1/eraport/raports', [
        'pendaftar_id' => $pendaftar->id,
        'tahun_ajaran_id' => $pendaftar->tahun_ajaran_id,
        'kelas_id' => $pendaftar->kelas_id,
        'semester' => 1,
        'details' => [
            [
                'eraport_indikator_id' => $indikator->id,
                'eraport_skala_capaian_id' => $skala->id,
                'narasi' => 'Anak menunjukkan perkembangan yang baik.',
                'urutan' => 1,
            ],
        ],
    ]);

    $createResponse
        ->assertCreated()
        ->assertJson([
            'success' => true,
            'data' => [
                'status' => 'draft',
            ],
        ]);

    $raportId = $createResponse->json('data.id');

    $this->patchJson("/api/v1/eraport/raports/{$raportId}/status", [
        'status' => 'published',
    ])
        ->assertUnprocessable()
        ->assertJsonPath('errors.status.0', 'Transisi status tidak valid: draft ke published.');
});

test('cannot spoof guru_id when creating observasi', function () {
    $this->seed(MasterDataSeeder::class);
    $this->seed(EraportMasterSeeder::class);

    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.observasi.manage']);

    $spoofedGuru = User::factory()->create([
        'role' => 'staff',
    ]);

    $pendaftar = createPendaftarForEraport();
    $indikator = EraportIndikator::query()->firstOrFail();

    Sanctum::actingAs($user);

    $this->postJson('/api/v1/eraport/observasis', [
        'pendaftar_id' => $pendaftar->id,
        'eraport_indikator_id' => $indikator->id,
        'guru_id' => $spoofedGuru->id,
        'tanggal_observasi' => now()->toDateString(),
        'catatan' => 'Catatan observasi harian.',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['guru_id']);
});

test('cannot create overlapping skala capaian value range', function () {
    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.master.manage']);

    Sanctum::actingAs($user);

    $this->postJson('/api/v1/eraport/skala-capaians', [
        'kode' => 'RANGE-A',
        'nama' => 'Range A',
        'min_nilai' => 20,
        'max_nilai' => 60,
        'urutan' => 1,
        'is_active' => true,
    ])->assertCreated();

    $this->postJson('/api/v1/eraport/skala-capaians', [
        'kode' => 'RANGE-B',
        'nama' => 'Range B',
        'min_nilai' => 55,
        'max_nilai' => 80,
        'urutan' => 2,
        'is_active' => true,
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['min_nilai']);
});

test('can sync raport details from daily assessments for 3 months', function () {
    $this->seed(MasterDataSeeder::class);
    $this->seed(EraportMasterSeeder::class);

    $user = User::factory()->create([
        'role' => 'staff',
    ]);
    grantPermissions($user, ['eraport.raport.manage', 'eraport.observasi.manage']);

    $pendaftar = createPendaftarForEraport();
    $indikator = EraportIndikator::query()->firstOrFail();

    EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BB'],
        ['nama' => 'Belum Berkembang', 'nilai' => 1, 'urutan' => 1, 'is_active' => true],
    );
    EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'MB'],
        ['nama' => 'Mulai Berkembang', 'nilai' => 2, 'urutan' => 2, 'is_active' => true],
    );
    EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BSH'],
        ['nama' => 'Berkembang Sesuai Harapan', 'nilai' => 3, 'urutan' => 3, 'is_active' => true],
    );
    EraportSkalaCapaian::query()->firstOrCreate(
        ['kode' => 'BSB'],
        ['nama' => 'Berkembang Sangat Baik', 'nilai' => 4, 'urutan' => 4, 'is_active' => true],
    );

    Sanctum::actingAs($user);

    $createResponse = $this->postJson('/api/v1/eraport/raports', [
        'pendaftar_id' => $pendaftar->id,
        'tahun_ajaran_id' => $pendaftar->tahun_ajaran_id,
        'kelas_id' => $pendaftar->kelas_id,
        'semester' => 1,
        'details' => [
            [
                'eraport_indikator_id' => $indikator->id,
                'nilai' => 1,
                'narasi' => 'Narasi awal',
                'urutan' => 1,
            ],
        ],
    ]);

    $raportId = (int) $createResponse->json('data.id');

    EraportDailyAssessment::query()->create([
        'pendaftar_id' => $pendaftar->id,
        'eraport_indikator_id' => $indikator->id,
        'guru_id' => $user->id,
        'tanggal_penilaian' => '2026-01-10',
        'nilai' => 2,
    ]);
    EraportDailyAssessment::query()->create([
        'pendaftar_id' => $pendaftar->id,
        'eraport_indikator_id' => $indikator->id,
        'guru_id' => $user->id,
        'tanggal_penilaian' => '2026-02-10',
        'nilai' => 3,
    ]);
    EraportDailyAssessment::query()->create([
        'pendaftar_id' => $pendaftar->id,
        'eraport_indikator_id' => $indikator->id,
        'guru_id' => $user->id,
        'tanggal_penilaian' => '2026-03-10',
        'nilai' => 4,
    ]);

    $response = $this->postJson("/api/v1/eraport/raports/{$raportId}/sync-from-daily-assessments", [
        'start_month' => '2026-01',
        'months_count' => 3,
    ]);

    $response
        ->assertOk()
        ->assertJson([
            'success' => true,
            'meta' => [
                'start_month' => '2026-01',
                'months_count' => 3,
                'indicators_synced' => 1,
            ],
        ]);

    expect((int) $response->json('data.details.0.nilai'))->toBe(3);
});
