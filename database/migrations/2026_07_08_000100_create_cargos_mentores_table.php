<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cargos_mentores', function (Blueprint $table) {
            $table->id();
            $table->string('cargo')->unique();
            $table->timestamps();
        });

        // Insertar por defecto 'Pastor', 'Líder' y 'Estudiante' para cumplir con el requerimiento inicial dinámico
        DB::table('cargos_mentores')->insert([
            ['cargo' => 'Pastor', 'created_at' => now(), 'updated_at' => now()],
            ['cargo' => 'Líder', 'created_at' => now(), 'updated_at' => now()],
            ['cargo' => 'Estudiante', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('cargos_mentores');
    }
};
