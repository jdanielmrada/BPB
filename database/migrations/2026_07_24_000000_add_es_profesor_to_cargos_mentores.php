<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cargos_mentores', function (Blueprint $table) {
            $table->boolean('es_profesor')->default(false)->after('cargo');
        });

        DB::table('cargos_mentores')->where('cargo', 'Pastor')->update(['es_profesor' => true]);
        DB::table('cargos_mentores')->where('cargo', 'Líder')->update(['es_profesor' => true]);
    }

    public function down(): void
    {
        Schema::table('cargos_mentores', function (Blueprint $table) {
            $table->dropColumn('es_profesor');
        });
    }
};
