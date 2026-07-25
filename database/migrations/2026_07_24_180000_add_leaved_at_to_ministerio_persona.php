<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ministerio_persona', function (Blueprint $table) {
            $table->timestamp('leaved_at')->nullable()->after('rol');
        });
    }

    public function down(): void
    {
        Schema::table('ministerio_persona', function (Blueprint $table) {
            $table->dropColumn('leaved_at');
        });
    }
};
