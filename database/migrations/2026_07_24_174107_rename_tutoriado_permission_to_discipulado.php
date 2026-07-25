<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('permissions')
            ->where('name', 'gestionar_tutoriado')
            ->update(['name' => 'gestionar_discipulado']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('permissions')
            ->where('name', 'gestionar_discipulado')
            ->update(['name' => 'gestionar_tutoriado']);
    }
};
