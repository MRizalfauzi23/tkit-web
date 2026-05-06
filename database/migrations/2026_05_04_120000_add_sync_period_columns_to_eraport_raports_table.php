<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('eraport_raports', function (Blueprint $table): void {
            $table->string('sync_start_month', 7)->nullable()->after('kehadiran_alpha');
            $table->unsignedTinyInteger('sync_months_count')->nullable()->after('sync_start_month');
            $table->date('sync_period_start_date')->nullable()->after('sync_months_count');
            $table->date('sync_period_end_date')->nullable()->after('sync_period_start_date');
            $table->timestamp('synced_from_daily_at')->nullable()->after('sync_period_end_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_raports', function (Blueprint $table): void {
            $table->dropColumn([
                'sync_start_month',
                'sync_months_count',
                'sync_period_start_date',
                'sync_period_end_date',
                'synced_from_daily_at',
            ]);
        });
    }
};
