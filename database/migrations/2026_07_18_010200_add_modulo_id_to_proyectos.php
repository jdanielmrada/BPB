<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('proyectos', function (Blueprint $table) {
            // Nullable for backward compat with existing proyectos that were
            // attached directly to a persona before modulo-grading existed.
            $table->foreignId('modulo_id')
                ->nullable()
                ->after('afi_student_id')
                ->constrained('modulos')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('proyectos', function (Blueprint $table) {
            $table->dropForeign(['modulo_id']);
            $table->dropColumn('modulo_id');
        });
    }
};
