<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name_es');
            $table->string('name_en');
            $table->string('category'); // conference, retreat, youth, family, outreach, worship
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->nullable();
            $table->string('location');
            $table->string('image_path')->nullable();
            $table->string('excerpt_es', 500)->nullable();
            $table->string('excerpt_en', 500)->nullable();
            $table->text('description_es')->nullable();
            $table->text('description_en')->nullable();
            $table->text('agenda_es')->nullable();
            $table->text('agenda_en')->nullable();
            $table->text('speakers_es')->nullable();
            $table->text('speakers_en')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
            $table->index('starts_at');
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
