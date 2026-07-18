<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('historiales', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->unsignedBigInteger('persona_id')->nullable();
            $table->string('historico_type')->nullable();
            $table->unsignedBigInteger('historico_id')->nullable();
            $table->string('modulo');
            $table->string('accion');
            $table->text('descripcion');
            $table->json('valores_anteriores')->nullable();
            $table->json('valores_nuevos')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('persona_id')->references('id')->on('personas')->onDelete('cascade');
            $table->index(['historico_type', 'historico_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historiales');
    }
};
