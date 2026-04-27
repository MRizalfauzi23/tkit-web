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
        Schema::table('pembayaran_seleksis', function (Blueprint $table): void {
            $table->string('gateway_provider', 30)->nullable()->after('status_pembayaran');
            $table->string('gateway_order_id', 100)->nullable()->unique()->after('gateway_provider');
            $table->string('gateway_transaction_id', 100)->nullable()->after('gateway_order_id');
            $table->string('gateway_transaction_status', 50)->nullable()->after('gateway_transaction_id');
            $table->string('gateway_redirect_url')->nullable()->after('gateway_transaction_status');
            $table->text('gateway_snap_token')->nullable()->after('gateway_redirect_url');
            $table->json('gateway_last_payload')->nullable()->after('gateway_snap_token');

            $table->index(['gateway_provider', 'gateway_transaction_status'], 'pembayaran_gateway_status_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pembayaran_seleksis', function (Blueprint $table): void {
            $table->dropIndex('pembayaran_gateway_status_idx');
            $table->dropUnique(['gateway_order_id']);
            $table->dropColumn([
                'gateway_provider',
                'gateway_order_id',
                'gateway_transaction_id',
                'gateway_transaction_status',
                'gateway_redirect_url',
                'gateway_snap_token',
                'gateway_last_payload',
            ]);
        });
    }
};
