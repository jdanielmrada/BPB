<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('afi_courses', function (Blueprint $table) {
            $table->unsignedBigInteger('profesor_id')->nullable()->after('requiere_nivel_id');
            $table->foreign('profesor_id')->references('id')->on('personas')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('afi_courses', function (Blueprint $table) {
            $table->dropForeign(['profesor_id']);
            $table->dropColumn('profesor_id');
        });
    }
};
