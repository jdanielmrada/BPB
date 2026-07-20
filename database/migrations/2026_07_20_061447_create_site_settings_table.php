<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // Seed default values
        DB::table('site_settings')->insert([
            ['key' => 'church.name', 'value' => 'Bendecidos para Bendecir', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'church.address', 'value' => 'Maracay, Venezuela', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'church.phone', 'value' => '+58 000 000 0000', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'church.email', 'value' => 'contacto@bpb.do', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'social.instagram', 'value' => 'https://instagram.com/bpb', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'social.facebook', 'value' => 'https://facebook.com/bpb', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'social.youtube', 'value' => 'https://youtube.com/@bpb', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'schedule.sunday', 'value' => 'Domingo · 9:00 AM y 11:00 AM', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'schedule.wednesday', 'value' => 'Miércoles · 7:30 PM', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'schedule.friday', 'value' => 'Viernes · 7:30 PM (Jóvenes)', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
