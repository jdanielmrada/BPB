<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('afi_courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('afi_level_id')->constrained('afi_levels')->cascadeOnDelete();
            $table->string('name_es');
            $table->string('name_en');
            $table->text('summary_es');
            $table->text('summary_en');
            $table->unsignedSmallInteger('order')->default(0);
            $table->unsignedSmallInteger('duration_hours')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('afi_courses');
    }
};
