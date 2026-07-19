<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pivot: students (personas) enrolled in a curso_edicion.
     *
     * - One persona can only be enrolled in the same edition once
     *   (enforced via the unique composite index).
     * - Deleting the edition removes the enrollments (cascade).
     * - Deleting the persona removes their enrollments across editions
     *   (cascade). Set null would leave orphan enrollment rows, so
     *   cascade is the correct choice here.
     */
    public function up(): void
    {
        Schema::create('curso_edicion_estudiante', function (Blueprint $table) {
            $table->id();

            $table->foreignId('curso_edicion_id')
                ->constrained('curso_ediciones')
                ->cascadeOnDelete();

            $table->foreignId('persona_id')
                ->constrained('personas')
                ->cascadeOnDelete();

            $table->timestamps();

            // A persona can only be enrolled in the same edition once.
            $table->unique(['curso_edicion_id', 'persona_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('curso_edicion_estudiante');
    }
};
