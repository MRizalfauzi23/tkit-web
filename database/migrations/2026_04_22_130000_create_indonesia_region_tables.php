<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function table(string $name): string
    {
        return config('laravolt.indonesia.table_prefix').$name;
    }

    public function up(): void
    {
        Schema::create($this->table('provinces'), function (Blueprint $table): void {
            $table->bigIncrements('id');
            $table->char('code', 2)->unique();
            $table->string('name', 255);
            $table->text('meta')->nullable();
            $table->timestamps();
        });

        Schema::create($this->table('cities'), function (Blueprint $table): void {
            $table->bigIncrements('id');
            $table->char('code', 4)->unique();
            $table->char('province_code', 2);
            $table->string('name', 255);
            $table->text('meta')->nullable();
            $table->timestamps();

            $table->foreign('province_code')
                ->references('code')
                ->on($this->table('provinces'))
                ->onUpdate('cascade')
                ->onDelete('restrict');
        });

        Schema::create($this->table('districts'), function (Blueprint $table): void {
            $table->bigIncrements('id');
            $table->char('code', 7)->unique();
            $table->char('city_code', 4);
            $table->string('name', 255);
            $table->text('meta')->nullable();
            $table->timestamps();

            $table->foreign('city_code')
                ->references('code')
                ->on($this->table('cities'))
                ->onUpdate('cascade')
                ->onDelete('restrict');
        });

        Schema::create($this->table('villages'), function (Blueprint $table): void {
            $table->bigIncrements('id');
            $table->char('code', 10)->unique();
            $table->char('district_code', 7);
            $table->string('name', 255);
            $table->text('meta')->nullable();
            $table->timestamps();

            $table->foreign('district_code')
                ->references('code')
                ->on($this->table('districts'))
                ->onUpdate('cascade')
                ->onDelete('restrict');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists($this->table('villages'));
        Schema::dropIfExists($this->table('districts'));
        Schema::dropIfExists($this->table('cities'));
        Schema::dropIfExists($this->table('provinces'));
    }
};
