<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('modulos', function (Blueprint $table) {
            $table->string('video_url')->nullable()->after('descripcion');
            $table->string('imagen_1')->nullable()->after('video_url');
            $table->string('imagen_2')->nullable()->after('imagen_1');
            $table->string('youtube_url')->nullable()->after('imagen_2');
            $table->string('instagram_url')->nullable()->after('youtube_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('modulos', function (Blueprint $table) {
            $table->dropColumn(['video_url', 'imagen_1', 'imagen_2', 'youtube_url', 'instagram_url']);
        });
    }
};
