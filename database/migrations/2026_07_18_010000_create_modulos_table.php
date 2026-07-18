<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('modulos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->foreignId('afi_level_id')
                ->constrained('afi_levels')
                ->cascadeOnDelete();
            $table->timestamps();

            // Module names are unique within the AFI curriculum so the gestor
            // cannot accidentally create two "Sanidad Interior" entries under
            // the same level.
            $table->unique(['nombre', 'afi_level_id'], 'modulos_nombre_level_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('modulos');
    }
};
