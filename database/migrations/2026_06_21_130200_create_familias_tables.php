<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('familias', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->timestamps();
        });

        Schema::create('familia_persona', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('familia_id');
            $table->unsignedBigInteger('persona_id');
            $table->string('rol'); // padre, madre, hijo, conyuge, tutor, otro
            $table->timestamps();

            $table->foreign('familia_id')->references('id')->on('familias')->onDelete('cascade');
            $table->foreign('persona_id')->references('id')->on('personas')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('familia_persona');
        Schema::dropIfExists('familias');
    }
};
