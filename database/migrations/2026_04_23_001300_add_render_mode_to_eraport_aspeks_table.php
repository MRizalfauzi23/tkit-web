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
        Schema::table('eraport_aspeks', function (Blueprint $table): void {
            $table->string('render_mode', 20)->default('matriks')->after('nama');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('eraport_aspeks', function (Blueprint $table): void {
            $table->dropColumn('render_mode');
        });
    }
};
