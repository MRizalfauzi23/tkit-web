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
            $table->string('header', 100)->nullable()->after('id');
            $table->string('menu', 100)->nullable()->after('header');
            $table->string('submenu', 100)->nullable()->after('menu');
            $table->string('page_name', 120)->nullable()->after('submenu');
            $table->string('icon', 120)->nullable()->after('page_name');
            $table->string('url', 180)->nullable()->after('slug');
            $table->unsignedInteger('max')->default(1)->after('url');
            $table->boolean('newtab')->default(false)->after('max');
            $table->boolean('sidebar')->default(true)->after('newtab');
            $table->boolean('status')->default(true)->after('sidebar');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('permissions', function (Blueprint $table): void {
            $table->dropColumn([
                'header',
                'menu',
                'submenu',
                'page_name',
                'icon',
                'url',
                'max',
                'newtab',
                'sidebar',
                'status',
            ]);
        });
    }
};

