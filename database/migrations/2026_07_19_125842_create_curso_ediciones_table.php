<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * A specific offering/edition of an afi_course. An edition is the runnable
     * instance of a course (a cohorte in the original Spanish terminology):
     * it has a start/end date, a professor, an optional location, an estado,
     * and an optional capacity. Editions always belong to a course; the
     * profesor is a persona (filtered to cargos_mentores in the UI).
     */
    public function up(): void
    {
        Schema::create('curso_ediciones', function (Blueprint $table) {
            $table->id();

            $table->foreignId('afi_course_id')
                ->constrained('afi_courses')
                ->cascadeOnDelete();

            $table->foreignId('profesor_id')
                ->nullable()
                ->constrained('personas')
                ->onDelete('set null');

            $table->date('fecha_inicio');
            $table->date('fecha_fin')->nullable();
            $table->string('ubicacion')->nullable();
            $table->string('estado')->default('activo');
            $table->unsignedInteger('capacidad_maxima')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('curso_ediciones');
    }
};
