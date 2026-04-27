<?php

use App\Services\Eraport\EraportIndikatorService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('angket:backfill-child-filled', function (): void {
    $marker = '__BANK_CHILD__';
    $metaMarker = '__BANK_META__';

    $rows = DB::table('angket_pertanyaans')
        ->select(['id', 'help_text', 'created_at', 'updated_at'])
        ->whereNotNull('help_text')
        ->where('help_text', 'like', $marker.'%')
        ->get();

    $updated = 0;
    $skipped = 0;

    foreach ($rows as $row) {
        $raw = trim((string) ($row->help_text ?? ''));
        $json = trim(substr($raw, strlen($marker)));
        $metaPos = strpos($json, $metaMarker);
        if ($metaPos !== false) {
            $json = trim(substr($json, 0, $metaPos));
        }

        $decoded = json_decode($json, true);
        if (! is_array($decoded)) {
            $skipped++;
            continue;
        }

        if (array_key_exists('filled', $decoded)) {
            $skipped++;
            continue;
        }

        $createdAt = $row->created_at ? strtotime((string) $row->created_at) : null;
        $updatedAt = $row->updated_at ? strtotime((string) $row->updated_at) : null;
        $isFilled = $createdAt !== null && $updatedAt !== null && $updatedAt > $createdAt;

        $decoded['filled'] = $isFilled;
        $encoded = json_encode($decoded, JSON_UNESCAPED_UNICODE);
        if (! is_string($encoded)) {
            $skipped++;
            continue;
        }

        DB::table('angket_pertanyaans')
            ->where('id', $row->id)
            ->update([
                'help_text' => $marker.$encoded,
            ]);
        $updated++;
    }

    $this->info("Backfill selesai. Updated: {$updated}, skipped: {$skipped}, total: ".$rows->count().'.');
})->purpose('Backfill metadata filled pada child soal bank angket');

Artisan::command('eraport:sync-default-indikators {--kelompok=all : Pilih tk_a, tk_b, atau all} {--mode=upsert : Pilih upsert atau reset-default}', function (): int {
    $kelompokOption = strtolower((string) $this->option('kelompok'));
    $mode = strtolower((string) $this->option('mode'));

    $validKelompok = ['tk_a', 'tk_b', 'all'];
    if (! in_array($kelompokOption, $validKelompok, true)) {
        $this->error('Opsi --kelompok tidak valid. Gunakan: tk_a, tk_b, atau all.');

        return 1;
    }

    $validMode = ['upsert', 'reset-default'];
    if (! in_array($mode, $validMode, true)) {
        $this->error('Opsi --mode tidak valid. Gunakan: upsert atau reset-default.');

        return 1;
    }

    /** @var EraportIndikatorService $service */
    $service = app(EraportIndikatorService::class);
    $summary = $service->syncDefault($kelompokOption, $mode);

    $this->info(sprintf(
        'Sinkronisasi indikator default selesai. Mode: %s, affected: %d, deleted: %d.',
        (string) $summary['mode'],
        (int) $summary['affected'],
        (int) $summary['deleted']
    ));

    return 0;
})->purpose('Sinkronisasi indikator default e-raport per kelompok TK');
