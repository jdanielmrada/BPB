<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Make afi_courses.afi_level_id nullable and change the foreign key's
     * on-delete behavior from cascade to set null.
     *
     * Rationale: courses are valid without a level (e.g., a cross-level
     * elective or a course in transition between levels). Switching to
     * `set null` protects course data when levels are reorganized or
     * removed instead of silently deleting the courses.
     */
    public function up(): void
    {
        Schema::table('afi_courses', function (Blueprint $table) {
            // 1. Drop the existing FK (cascade on delete).
            $table->dropForeign(['afi_level_id']);

            // 2. Make the column nullable.
            $table->foreignId('afi_level_id')->nullable()->change();

            // 3. Re-add the FK with set null on delete.
            $table->foreign('afi_level_id')
                ->references('id')->on('afi_levels')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('afi_courses', function (Blueprint $table) {
            $table->dropForeign(['afi_level_id']);

            $table->foreignId('afi_level_id')->nullable(false)->change();

            $table->foreign('afi_level_id')
                ->references('id')->on('afi_levels')
                ->onDelete('cascade');
        });
    }
};
