<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ministerio_persona', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('ministerio_id');
            $table->unsignedBigInteger('persona_id');
            $table->string('rol'); // lider, servidor, colaborador, coordinador, otro
            $table->timestamps();

            $table->foreign('ministerio_id')->references('id')->on('ministerios')->onDelete('cascade');
            $table->foreign('persona_id')->references('id')->on('personas')->onDelete('cascade');

            // A persona serves in a ministerio at most once; updates to `rol`
            // flow through sync() and re-use this index for the lookup.
            $table->unique(['ministerio_id', 'persona_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ministerio_persona');
    }
};
