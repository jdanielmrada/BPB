<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('afi_students', function (Blueprint $table) {
            $table->boolean('is_premium')->default(false)->after('is_featured');
        });

        Schema::table('afi_courses', function (Blueprint $table) {
            $table->unsignedBigInteger('requiere_nivel_id')->nullable()->after('afi_level_id');
            $table->foreign('requiere_nivel_id')->references('id')->on('afi_levels')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('afi_courses', function (Blueprint $table) {
            $table->dropForeign(['requiere_nivel_id']);
            $table->dropColumn('requiere_nivel_id');
        });

        Schema::table('afi_students', function (Blueprint $table) {
            $table->dropColumn('is_premium');
        });
    }
};
