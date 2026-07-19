<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tutoriado_historial', function (Blueprint $table) {
            $table->id();
            $table->foreignId('persona_id')->constrained('personas')->cascadeOnDelete();
            $table->unsignedBigInteger('tutor_anterior_id')->nullable();
            $table->unsignedBigInteger('tutor_nuevo_id')->nullable();
            $table->timestamp('fecha_cambio');
            $table->foreignId('cambiado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->text('motivo')->nullable();
            $table->timestamps();

            $table->foreign('tutor_anterior_id')->references('id')->on('personas')->nullOnDelete();
            $table->foreign('tutor_nuevo_id')->references('id')->on('personas')->nullOnDelete();
            $table->index('persona_id');
            $table->index('fecha_cambio');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tutoriado_historial');
    }
};
