<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('afi_levels', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->unsignedTinyInteger('order');
            $table->string('color_token'); // green | yellow | black
            $table->string('icon_name');   // lucide icon
            $table->string('name_es');
            $table->string('name_en');
            $table->string('tagline_es');
            $table->string('tagline_en');
            $table->text('description_es');
            $table->text('description_en');
            $table->text('objectives_es')->nullable();
            $table->text('objectives_en')->nullable();
            $table->unsignedSmallInteger('duration_weeks')->default(8);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('afi_levels');
    }
};
