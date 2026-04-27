<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('angket_jawaban_drafts')) {
            $indexExists = DB::table('information_schema.STATISTICS')
                ->where('TABLE_SCHEMA', DB::raw('DATABASE()'))
                ->where('TABLE_NAME', 'angket_jawaban_drafts')
                ->where('INDEX_NAME', 'angket_draft_session_updated_idx')
                ->exists();

            if (! $indexExists) {
                Schema::table('angket_jawaban_drafts', function (Blueprint $table): void {
                    $table->index(['angket_pendaftar_session_id', 'updated_at'], 'angket_draft_session_updated_idx');
                });
            }

            return;
        }

        Schema::create('angket_jawaban_drafts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('angket_pendaftar_session_id')->constrained('angket_pendaftar_sessions')->cascadeOnDelete();
            $table->foreignId('angket_pertanyaan_id')->constrained('angket_pertanyaans')->cascadeOnDelete();
            $table->longText('jawaban_value')->nullable();
            $table->json('jawaban_json')->nullable();
            $table->longText('followup_value')->nullable();
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();

            $table->unique(['angket_pendaftar_session_id', 'angket_pertanyaan_id'], 'angket_draft_unique');
            $table->index(['angket_pendaftar_session_id', 'updated_at'], 'angket_draft_session_updated_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('angket_jawaban_drafts');
    }
};
