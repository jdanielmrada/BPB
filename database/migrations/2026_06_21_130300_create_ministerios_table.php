<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ministerios', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->unsignedBigInteger('lider_id')->nullable();
            $table->timestamps();

            $table->foreign('lider_id')->references('id')->on('personas')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ministerios');
    }
};
