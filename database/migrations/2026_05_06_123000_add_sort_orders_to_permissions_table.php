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
        Schema::table('permissions', function (Blueprint $table): void {
            $table->unsignedInteger('header_order')->default(0)->after('header');
            $table->unsignedInteger('menu_order')->default(0)->after('menu');
            $table->unsignedInteger('submenu_order')->default(0)->after('submenu');
            $table->unsignedInteger('page_order')->default(0)->after('page_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('permissions', function (Blueprint $table): void {
            $table->dropColumn([
                'header_order',
                'menu_order',
                'submenu_order',
                'page_order',
            ]);
        });
    }
};

