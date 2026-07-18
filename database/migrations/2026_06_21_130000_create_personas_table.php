<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personas', function (Blueprint $table) {
            $table->id();
            $table->string('nombres');
            $table->string('apellidos');
            $table->string('email')->nullable();
            $table->string('telefono')->nullable();
            $table->string('profesion')->nullable();
            $table->unsignedBigInteger('pastor_id')->nullable();
            $table->boolean('bautismo_agua')->default(false);
            $table->date('fecha_bautismo_agua')->nullable();
            $table->boolean('bautismo_espiritu')->default(false);
            $table->boolean('se_congrega')->default(false);
            $table->boolean('dates_milestone')->default(false);
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->foreign('pastor_id')->references('id')->on('personas')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personas');
    }
};
