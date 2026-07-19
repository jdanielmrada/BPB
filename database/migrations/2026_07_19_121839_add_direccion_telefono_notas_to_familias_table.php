<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('familias', function (Blueprint $table) {
            $table->string('direccion')->nullable()->after('nombre');
            $table->string('telefono')->nullable()->after('direccion');
            $table->text('notas')->nullable()->after('telefono');
        });
    }

    public function down(): void
    {
        Schema::table('familias', function (Blueprint $table) {
            $table->dropColumn(['direccion', 'telefono', 'notas']);
        });
    }
};
