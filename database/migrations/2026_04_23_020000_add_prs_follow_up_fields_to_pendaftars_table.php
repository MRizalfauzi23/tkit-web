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
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->text('prs_follow_up_note')->nullable()->after('no_hp_ibu');
            $table->timestamp('prs_follow_up_updated_at')->nullable()->after('prs_follow_up_note');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropColumn([
                'prs_follow_up_note',
                'prs_follow_up_updated_at',
            ]);
        });
    }
};
