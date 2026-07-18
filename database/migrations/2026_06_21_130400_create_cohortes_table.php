<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cohortes', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->unsignedBigInteger('afi_level_id');
            $table->date('fecha_inicio');
            $table->boolean('activa')->default(true);
            $table->timestamps();

            $table->foreign('afi_level_id')->references('id')->on('afi_levels')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cohortes');
    }
};
