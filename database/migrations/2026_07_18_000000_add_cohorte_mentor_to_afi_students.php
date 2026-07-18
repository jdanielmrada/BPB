<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('afi_students', function (Blueprint $table) {
            $table->foreignId('cohorte_id')
                ->nullable()
                ->after('afi_level_id')
                ->constrained('cohortes')
                ->nullOnDelete();

            $table->foreignId('mentor_id')
                ->nullable()
                ->after('cohorte_id')
                ->constrained('personas')
                ->nullOnDelete();
        });

        // Composite unique constraint: a persona can only be enrolled once
        // in the same cohorte. Nullable cohorte_id allows legacy rows without
        // cohorte to coexist (NULLs are treated as distinct in unique indexes).
        Schema::table('afi_students', function (Blueprint $table) {
            $table->unique(['persona_id', 'cohorte_id'], 'afi_students_persona_cohorte_unique');
        });
    }

    public function down(): void
    {
        Schema::table('afi_students', function (Blueprint $table) {
            $table->dropUnique('afi_students_persona_cohorte_unique');
            $table->dropForeign(['cohorte_id']);
            $table->dropForeign(['mentor_id']);
            $table->dropColumn(['cohorte_id', 'mentor_id']);
        });
    }
};
