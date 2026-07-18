<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class MigracionModuloAfiV2Test extends TestCase
{
    use RefreshDatabase;

    // =========================================================
    //  Schema — modulos
    // =========================================================

    public function test_modulos_table_exists(): void
    {
        $this->assertTrue(
            Schema::hasTable('modulos'),
            'modulos table MUST exist after migrations run.'
        );
    }

    public function test_modulos_has_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumn('modulos', 'id'));
        $this->assertTrue(Schema::hasColumn('modulos', 'nombre'));
        $this->assertTrue(Schema::hasColumn('modulos', 'descripcion'));
        $this->assertTrue(Schema::hasColumn('modulos', 'afi_level_id'));
        $this->assertTrue(Schema::hasColumn('modulos', 'created_at'));
        $this->assertTrue(Schema::hasColumn('modulos', 'updated_at'));
    }

    // =========================================================
    //  Schema — cohortes new columns
    // =========================================================

    public function test_cohortes_has_profesor_id_column(): void
    {
        $this->assertTrue(
            Schema::hasColumn('cohortes', 'profesor_id'),
            'cohortes.profesor_id MUST exist (FK personas, nullable).'
        );
    }

    public function test_cohortes_has_seccion_column(): void
    {
        $this->assertTrue(
            Schema::hasColumn('cohortes', 'seccion'),
            'cohortes.seccion MUST exist (string, nullable).'
        );
    }

    // =========================================================
    //  Schema — proyectos new column
    // =========================================================

    public function test_proyectos_has_modulo_id_column(): void
    {
        $this->assertTrue(
            Schema::hasColumn('proyectos', 'modulo_id'),
            'proyectos.modulo_id MUST exist (FK modulos, nullable).'
        );
    }
}
