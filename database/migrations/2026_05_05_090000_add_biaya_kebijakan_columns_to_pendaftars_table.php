<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->string('payment_mode', 32)->default('normal')->after('status_pembayaran');
            $table->decimal('biaya_kebijakan_nominal', 14, 2)->nullable()->after('payment_mode');
            $table->text('biaya_kebijakan_catatan')->nullable()->after('biaya_kebijakan_nominal');
            $table->foreignId('biaya_kebijakan_set_by')->nullable()->after('biaya_kebijakan_catatan')->constrained('users')->nullOnDelete();
            $table->timestamp('biaya_kebijakan_set_at')->nullable()->after('biaya_kebijakan_set_by');
        });
    }

    public function down(): void
    {
        Schema::table('pendaftars', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('biaya_kebijakan_set_by');
            $table->dropColumn([
                'payment_mode',
                'biaya_kebijakan_nominal',
                'biaya_kebijakan_catatan',
                'biaya_kebijakan_set_at',
            ]);
        });
    }
};

