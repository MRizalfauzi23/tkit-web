<?php

use App\Models\EraportIndikator;
use Database\Seeders\EraportMasterSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('sync command can seed default indikator by selected kelompok', function () {
    $this->artisan('eraport:sync-default-indikators --kelompok=tk_a')
        ->assertExitCode(0);

    expect(EraportIndikator::query()->where('kelompok', 'tk_a')->count())->toBeGreaterThan(0);
    expect(EraportIndikator::query()->where('kelompok', 'tk_b')->count())->toBe(0);
});

test('sync command reset-default refreshes default rows without deleting custom indikator', function () {
    $this->artisan('eraport:sync-default-indikators --kelompok=tk_a')
        ->assertExitCode(0);

    $default = collect(EraportMasterSeeder::defaultIndikators())
        ->first(fn (array $item): bool => $item['kode'] === 'NAP-TKA-S1-01');

    expect($default)->not->toBeNull();

    EraportIndikator::query()
        ->where('kode', 'NAP-TKA-S1-01')
        ->update([
            'indikator' => 'DIUBAH MANUAL',
        ]);

    $custom = EraportIndikator::query()->create([
        'eraport_aspek_id' => EraportIndikator::query()->where('kode', 'NAP-TKA-S1-01')->value('eraport_aspek_id'),
        'kode' => 'CUSTOM-TKA-01',
        'kelompok' => 'tk_a',
        'semester' => 1,
        'urutan' => 99,
        'indikator' => 'Indikator custom sekolah.',
        'is_active' => true,
    ]);

    $this->artisan('eraport:sync-default-indikators --kelompok=tk_a --mode=reset-default')
        ->assertExitCode(0);

    expect(EraportIndikator::query()->where('kode', 'CUSTOM-TKA-01')->exists())->toBeTrue();
    expect(EraportIndikator::query()->where('kode', 'NAP-TKA-S1-01')->value('indikator'))
        ->toBe($default['indikator']);
    expect($custom->fresh())->not->toBeNull();
});
