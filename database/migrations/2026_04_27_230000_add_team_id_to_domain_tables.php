<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Domain tables that must be team-scoped.
     *
     * @var array<int, string>
     */
    protected array $tables = [
        'tahun_ajarans',
        'jenis_pembayarans',
        'kelas',
        'gelombang_ppdbs',
        'tahaps',
        'biayas',
        'surats',
        'jenis_pendaftarans',
        'pendaftars',
        'pembayaran_seleksis',
        'biaya_kriterias',
        'nomor_pendaftaran_counters',
        'angket_forms',
        'angket_sections',
        'angket_pertanyaans',
        'angket_pendaftar_sessions',
        'angket_jawaban_drafts',
        'angket_jawabans',
        'eraport_aspeks',
        'eraport_skala_capaians',
        'eraport_indikators',
        'eraport_raports',
        'eraport_raport_details',
        'eraport_observasis',
        'eraport_activity_logs',
        'rombels',
        'website_registration_infos',
        'website_testimonials',
        'website_facilities',
        'website_galleries',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach ($this->tables as $table) {
            if (! Schema::hasTable($table) || Schema::hasColumn($table, 'team_id')) {
                continue;
            }

            Schema::table($table, function (Blueprint $table): void {
                $table->foreignId('team_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('teams')
                    ->nullOnDelete();

                $table->index('team_id');
            });
        }

        $defaultTeamId = DB::table('teams')->orderBy('id')->value('id');

        if (! is_numeric($defaultTeamId)) {
            return;
        }

        foreach ($this->tables as $table) {
            if (! Schema::hasTable($table) || ! Schema::hasColumn($table, 'team_id')) {
                continue;
            }

            DB::table($table)
                ->whereNull('team_id')
                ->update(['team_id' => (int) $defaultTeamId]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach ($this->tables as $table) {
            if (! Schema::hasTable($table) || ! Schema::hasColumn($table, 'team_id')) {
                continue;
            }

            Schema::table($table, function (Blueprint $table): void {
                $table->dropConstrainedForeignId('team_id');
            });
        }
    }
};
