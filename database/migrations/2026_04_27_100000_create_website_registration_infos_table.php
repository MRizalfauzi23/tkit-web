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
        Schema::create('website_registration_infos', function (Blueprint $table): void {
            $table->id();
            $table->string('title', 160);
            $table->string('subtitle', 255)->nullable();
            $table->string('point_1', 255)->nullable();
            $table->string('point_2', 255)->nullable();
            $table->string('point_3', 255)->nullable();
            $table->string('image_url', 255)->nullable();
            $table->unsignedInteger('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('website_registration_infos');
    }
};

