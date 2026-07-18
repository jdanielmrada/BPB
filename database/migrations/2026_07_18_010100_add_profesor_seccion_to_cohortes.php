<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cohortes', function (Blueprint $table) {
            // Profesor is the lead teacher/mentor assigned to a cohorte. New
            // enrollments auto-copy this to the AfiStudent.mentor_id so we
            // keep a single source of truth for "who is teaching this group".
            $table->foreignId('profesor_id')
                ->nullable()
                ->after('fecha_inicio')
                ->constrained('personas')
                ->nullOnDelete();

            // Seccion is a free-form label like "A" or "B" used when a level
            // runs multiple parallel cohortes in the same term.
            $table->string('seccion')
                ->nullable()
                ->after('profesor_id');
        });
    }

    public function down(): void
    {
        Schema::table('cohortes', function (Blueprint $table) {
            $table->dropForeign(['profesor_id']);
            $table->dropColumn(['profesor_id', 'seccion']);
        });
    }
};
