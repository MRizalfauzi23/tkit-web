<?php

use App\Services\Eraport\EraportIndikatorService;
use App\Services\Ppdb\MidtransService;
use App\Models\Team;
use App\Models\PembayaranSeleksi;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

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

Artisan::command('teams:reassign-data
    {--dry-run : Simulasikan tanpa update data}
    {--fallback-team= : Slug team fallback jika user tidak punya current_team}
    {--master-team= : Slug team untuk assign master data}
', function (): int {
    $isDryRun = (bool) $this->option('dry-run');
    $fallbackTeamSlug = trim((string) $this->option('fallback-team'));
    $masterTeamSlug = trim((string) $this->option('master-team'));

    $fallbackTeamId = null;
    if ($fallbackTeamSlug !== '') {
        $fallbackTeamId = Team::query()->where('slug', $fallbackTeamSlug)->value('id');
        if (! is_numeric($fallbackTeamId)) {
            $this->error("Fallback team dengan slug '{$fallbackTeamSlug}' tidak ditemukan.");
            return 1;
        }
    }

    $masterTeamId = null;
    if ($masterTeamSlug !== '') {
        $masterTeamId = Team::query()->where('slug', $masterTeamSlug)->value('id');
        if (! is_numeric($masterTeamId)) {
            $this->error("Master team dengan slug '{$masterTeamSlug}' tidak ditemukan.");
            return 1;
        }
    }

    $this->line('Mode: '.($isDryRun ? 'DRY RUN' : 'EXECUTE'));
    $this->line('Fallback team: '.($fallbackTeamSlug !== '' ? $fallbackTeamSlug : '-'));
    $this->line('Master team: '.($masterTeamSlug !== '' ? $masterTeamSlug : '-'));

    $summary = [];

    $countAndMaybeUpdate = function (string $label, string $countSql, string $updateSql, array $bindings = []) use (&$summary, $isDryRun): void {
        $row = DB::selectOne($countSql, $bindings);
        $count = (int) (($row->total ?? 0));

        if (! $isDryRun && $count > 0) {
            DB::statement($updateSql, $bindings);
        }

        $summary[] = ['label' => $label, 'affected' => $count];
        $this->line(sprintf('%s: %d row(s)%s', $label, $count, $isDryRun ? ' [dry-run]' : ''));
    };

    if ($fallbackTeamId !== null) {
        $countAndMaybeUpdate(
            'pendaftars <- users.current_team_id (with fallback)',
            'SELECT COUNT(*) AS total
             FROM pendaftars p
             LEFT JOIN users u ON u.id = p.user_id
             WHERE COALESCE(u.current_team_id, ?, p.team_id) <> p.team_id',
            'UPDATE pendaftars p
             LEFT JOIN users u ON u.id = p.user_id
             SET p.team_id = COALESCE(u.current_team_id, ?, p.team_id)
             WHERE COALESCE(u.current_team_id, ?, p.team_id) <> p.team_id',
            [(int) $fallbackTeamId, (int) $fallbackTeamId, (int) $fallbackTeamId],
        );
    } else {
        $countAndMaybeUpdate(
            'pendaftars <- users.current_team_id',
            'SELECT COUNT(*) AS total
             FROM pendaftars p
             INNER JOIN users u ON u.id = p.user_id
             WHERE u.current_team_id IS NOT NULL
             AND (p.team_id IS NULL OR p.team_id <> u.current_team_id)',
            'UPDATE pendaftars p
             INNER JOIN users u ON u.id = p.user_id
             SET p.team_id = u.current_team_id
             WHERE u.current_team_id IS NOT NULL
             AND (p.team_id IS NULL OR p.team_id <> u.current_team_id)',
        );
    }

    $propagation = [
        [
            'label' => 'pembayaran_seleksis <- pendaftars',
            'count' => 'SELECT COUNT(*) AS total
                        FROM pembayaran_seleksis t
                        INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE pembayaran_seleksis t
                         INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'angket_pendaftar_sessions <- pendaftars',
            'count' => 'SELECT COUNT(*) AS total
                        FROM angket_pendaftar_sessions t
                        INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE angket_pendaftar_sessions t
                         INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'angket_jawabans <- pendaftars',
            'count' => 'SELECT COUNT(*) AS total
                        FROM angket_jawabans t
                        INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE angket_jawabans t
                         INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'eraport_raports <- pendaftars',
            'count' => 'SELECT COUNT(*) AS total
                        FROM eraport_raports t
                        INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE eraport_raports t
                         INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'eraport_observasis <- pendaftars',
            'count' => 'SELECT COUNT(*) AS total
                        FROM eraport_observasis t
                        INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE eraport_observasis t
                         INNER JOIN pendaftars s ON s.id = t.pendaftar_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'angket_jawaban_drafts <- angket_pendaftar_sessions',
            'count' => 'SELECT COUNT(*) AS total
                        FROM angket_jawaban_drafts t
                        INNER JOIN angket_pendaftar_sessions s ON s.id = t.angket_pendaftar_session_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE angket_jawaban_drafts t
                         INNER JOIN angket_pendaftar_sessions s ON s.id = t.angket_pendaftar_session_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'eraport_raport_details <- eraport_raports',
            'count' => 'SELECT COUNT(*) AS total
                        FROM eraport_raport_details t
                        INNER JOIN eraport_raports s ON s.id = t.eraport_raport_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE eraport_raport_details t
                         INNER JOIN eraport_raports s ON s.id = t.eraport_raport_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'eraport_activity_logs <- eraport_raports',
            'count' => 'SELECT COUNT(*) AS total
                        FROM eraport_activity_logs t
                        INNER JOIN eraport_raports s ON s.id = t.eraport_raport_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE eraport_activity_logs t
                         INNER JOIN eraport_raports s ON s.id = t.eraport_raport_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'angket_sections <- angket_forms',
            'count' => 'SELECT COUNT(*) AS total
                        FROM angket_sections t
                        INNER JOIN angket_forms s ON s.id = t.angket_form_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE angket_sections t
                         INNER JOIN angket_forms s ON s.id = t.angket_form_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'angket_pertanyaans <- angket_sections',
            'count' => 'SELECT COUNT(*) AS total
                        FROM angket_pertanyaans t
                        INNER JOIN angket_sections s ON s.id = t.angket_section_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE angket_pertanyaans t
                         INNER JOIN angket_sections s ON s.id = t.angket_section_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
        [
            'label' => 'biaya_kriterias <- biayas',
            'count' => 'SELECT COUNT(*) AS total
                        FROM biaya_kriterias t
                        INNER JOIN biayas s ON s.id = t.biaya_id
                        WHERE s.team_id IS NOT NULL
                        AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
            'update' => 'UPDATE biaya_kriterias t
                         INNER JOIN biayas s ON s.id = t.biaya_id
                         SET t.team_id = s.team_id
                         WHERE s.team_id IS NOT NULL
                         AND (t.team_id IS NULL OR t.team_id <> s.team_id)',
        ],
    ];

    foreach ($propagation as $item) {
        $countAndMaybeUpdate($item['label'], $item['count'], $item['update']);
    }

    if ($masterTeamId !== null) {
        $masterTables = [
            'tahun_ajarans',
            'jenis_pembayarans',
            'kelas',
            'gelombang_ppdbs',
            'tahaps',
            'biayas',
            'surats',
            'jenis_pendaftarans',
            'nomor_pendaftaran_counters',
            'angket_forms',
            'eraport_aspeks',
            'eraport_skala_capaians',
            'eraport_indikators',
            'rombels',
            'website_registration_infos',
            'website_testimonials',
            'website_facilities',
            'website_galleries',
        ];

        foreach ($masterTables as $tableName) {
            $label = "{$tableName} <- {$masterTeamSlug}";
            $countSql = "SELECT COUNT(*) AS total FROM {$tableName} WHERE team_id IS NULL OR team_id <> ?";
            $updateSql = "UPDATE {$tableName} SET team_id = ? WHERE team_id IS NULL OR team_id <> ?";
            $countAndMaybeUpdate($label, $countSql, $updateSql, [(int) $masterTeamId, (int) $masterTeamId, (int) $masterTeamId]);
        }
    }

    $total = collect($summary)->sum('affected');
    $this->newLine();
    $this->info('Selesai '.($isDryRun ? '(dry-run)' : '(execute)').". Total affected candidate: {$total} row(s).");

    if ($masterTeamId === null) {
        $this->warn('Master data belum di-assign team spesifik. Jika diperlukan, jalankan ulang dengan --master-team=<slug>.');
    }

    return 0;
})->purpose('Re-assign data tenant per team dengan mode dry-run dan opsi assign master data');

Artisan::command('payments:sync-midtrans-pending {--limit=200 : Maksimal transaksi yang diproses} {--older-than=60 : Ambil transaksi yang last update lebih tua dari N detik}', function (MidtransService $midtransService): int {
    $limit = max(1, min((int) $this->option('limit'), 1000));
    $olderThanSeconds = max(0, (int) $this->option('older-than'));
    $cutoff = now()->subSeconds($olderThanSeconds);

    $payments = PembayaranSeleksi::query()
        ->with('pendaftar:id,status_pembayaran')
        ->where('gateway_provider', 'midtrans')
        ->whereIn('status_pembayaran', ['pending', 'menunggu_verifikasi'])
        ->where('updated_at', '<=', $cutoff)
        ->orderBy('updated_at')
        ->limit($limit)
        ->get();

    $processed = 0;
    $updated = 0;
    $failed = 0;

    foreach ($payments as $payment) {
        $processed++;

        try {
            $statusPayload = $midtransService->getTransactionStatus((string) $payment->gateway_order_id);
            $mappedStatus = $midtransService->mapStatus(
                (string) ($statusPayload['transaction_status'] ?? ''),
                isset($statusPayload['fraud_status']) ? (string) $statusPayload['fraud_status'] : null,
            );

            $nextPaymentStatus = (string) ($mappedStatus['payment_status'] ?? 'pending');
            $nextPendaftarStatus = (string) ($mappedStatus['pendaftar_status'] ?? 'belum_bayar');
            $transactionStatus = (string) ($statusPayload['transaction_status'] ?? '');
            $grossAmount = isset($statusPayload['gross_amount']) ? (float) $statusPayload['gross_amount'] : null;
            $paymentType = (string) ($statusPayload['payment_type'] ?? '');

            $shouldUpdatePayment = $payment->status_pembayaran !== $nextPaymentStatus
                || ($transactionStatus !== '' && $payment->gateway_transaction_status !== $transactionStatus)
                || ($grossAmount !== null && (float) ($payment->nominal_bayar ?? 0.0) !== $grossAmount)
                || ($paymentType !== '' && $payment->metode_pembayaran !== $paymentType);

            if (! $shouldUpdatePayment) {
                continue;
            }

            DB::transaction(function () use ($payment, $statusPayload, $nextPaymentStatus, $nextPendaftarStatus, $transactionStatus, $grossAmount, $paymentType): void {
                $payment->update([
                    'status_pembayaran' => $nextPaymentStatus,
                    'nominal_bayar' => $grossAmount !== null ? $grossAmount : $payment->nominal_bayar,
                    'metode_pembayaran' => $paymentType !== '' ? $paymentType : $payment->metode_pembayaran,
                    'tanggal_bayar' => in_array($nextPaymentStatus, ['lunas', 'menunggu_verifikasi'], true)
                        ? ($payment->tanggal_bayar ?? now()->toDateString())
                        : $payment->tanggal_bayar,
                    'gateway_transaction_id' => (string) ($statusPayload['transaction_id'] ?? $payment->gateway_transaction_id),
                    'gateway_transaction_status' => $transactionStatus !== '' ? $transactionStatus : $payment->gateway_transaction_status,
                    'gateway_last_payload' => $statusPayload,
                ]);

                $payment->pendaftar()->update([
                    'status_pembayaran' => $nextPendaftarStatus,
                ]);
            });

            $updated++;
        } catch (\Throwable $exception) {
            $failed++;
            report($exception);
        }
    }

    $this->info("Midtrans sync selesai. Diproses: {$processed}, diupdate: {$updated}, gagal: {$failed}.");

    return $failed > 0 ? 1 : 0;
})->purpose('Sinkronisasi status pembayaran Midtrans pending tanpa webhook');

Schedule::command('payments:sync-midtrans-pending --limit=200 --older-than=60')
    ->everyMinute()
    ->withoutOverlapping();
