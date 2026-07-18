<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proyectos', function (Blueprint $table) {
            // Make persona_id nullable so evaluations can be attached directly
            // to an AfiStudent (afi_student_id) without forcing a persona chain.
            $table->unsignedBigInteger('persona_id')->nullable()->change();

            $table->string('estado', 32)
                ->nullable()
                ->default('pendiente')
                ->after('calificacion');

            $table->text('retroalimentacion')
                ->nullable()
                ->after('estado');

            $table->foreignId('afi_student_id')
                ->nullable()
                ->after('retroalimentacion')
                ->constrained('afi_students')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('proyectos', function (Blueprint $table) {
            $table->dropForeign(['afi_student_id']);
            $table->dropColumn(['estado', 'retroalimentacion', 'afi_student_id']);
            $table->unsignedBigInteger('persona_id')->nullable(false)->change();
        });
    }
};
