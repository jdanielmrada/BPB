<?php

namespace Tests\Feature;

use App\Models\AfiStudent;
use App\Models\AfiLevel;
use App\Models\Cohorte;
use App\Models\Persona;
use App\Models\Proyecto;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class MigracionAfiTest extends TestCase
{
    use RefreshDatabase;

    // =========================================================
    //  Schema — afi_students
    // =========================================================

    public function test_afi_students_has_cohorte_id_column(): void
    {
        $this->assertTrue(Schema::hasColumn('afi_students', 'cohorte_id'));
    }

    public function test_afi_students_has_mentor_id_column(): void
    {
        $this->assertTrue(Schema::hasColumn('afi_students', 'mentor_id'));
    }

    public function test_afi_students_cohorte_and_mentor_are_nullable(): void
    {
        $level = AfiLevel::create([
            'slug' => 'affirm',
            'order' => 1,
            'color_token' => 'green',
            'icon_name' => 'Anchor',
            'name_es' => 'Afírmate',
            'name_en' => 'Affirm',
            'tagline_es' => 'Bases',
            'tagline_en' => 'Foundations',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 10,
        ]);
        $persona = Persona::create([
            'nombres' => 'Test',
            'apellidos' => 'User',
            'bautismo_agua' => true,
            'bautismo_espiritu' => true,
            'se_congrega' => true,
        ]);

        // Should be creatable without cohorte_id or mentor_id.
        $student = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->assertNull($student->cohorte_id);
        $this->assertNull($student->mentor_id);
    }

    public function test_afi_students_unique_constraint_on_persona_cohorte(): void
    {
        $level = AfiLevel::create([
            'slug' => 'affirm',
            'order' => 1,
            'color_token' => 'green',
            'icon_name' => 'Anchor',
            'name_es' => 'Afírmate',
            'name_en' => 'Affirm',
            'tagline_es' => 'Bases',
            'tagline_en' => 'Foundations',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 10,
        ]);
        $persona = Persona::create([
            'nombres' => 'A',
            'apellidos' => 'B',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
        $cohorte = Cohorte::create([
            'nombre' => 'Cohorte 1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);

        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->expectException(\Illuminate\Database\QueryException::class);
        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);
    }

    public function test_afi_students_same_persona_can_be_in_multiple_cohortes(): void
    {
        $level = AfiLevel::create([
            'slug' => 'affirm',
            'order' => 1,
            'color_token' => 'green',
            'icon_name' => 'Anchor',
            'name_es' => 'Afírmate',
            'name_en' => 'Affirm',
            'tagline_es' => 'Bases',
            'tagline_en' => 'Foundations',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 10,
        ]);
        $persona = Persona::create([
            'nombres' => 'A',
            'apellidos' => 'B',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
        $c1 = Cohorte::create([
            'nombre' => 'C1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);
        $c2 = Cohorte::create([
            'nombre' => 'C2',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-08-01',
            'activa' => true,
        ]);

        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $c1->id,
            'joined_at' => '2026-01-01',
        ]);
        $s2 = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $c2->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->assertSame($c2->id, $s2->cohorte_id);
        $this->assertSame(2, AfiStudent::where('persona_id', $persona->id)->count());
    }

    // =========================================================
    //  Schema — proyectos
    // =========================================================

    public function test_proyectos_has_estado_column(): void
    {
        $this->assertTrue(Schema::hasColumn('proyectos', 'estado'));
    }

    public function test_proyectos_has_retroalimentacion_column(): void
    {
        $this->assertTrue(Schema::hasColumn('proyectos', 'retroalimentacion'));
    }

    public function test_proyectos_has_afi_student_id_column(): void
    {
        $this->assertTrue(Schema::hasColumn('proyectos', 'afi_student_id'));
    }

    public function test_proyectos_estado_defaults_to_pendiente(): void
    {
        $level = AfiLevel::create([
            'slug' => 'affirm',
            'order' => 1,
            'color_token' => 'green',
            'icon_name' => 'Anchor',
            'name_es' => 'Afírmate',
            'name_en' => 'Affirm',
            'tagline_es' => 'Bases',
            'tagline_en' => 'Foundations',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 10,
        ]);
        $persona = Persona::create([
            'nombres' => 'A',
            'apellidos' => 'B',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
        $cohorte = Cohorte::create([
            'nombre' => 'C1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);
        $student = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        $proyecto = Proyecto::create([
            'afi_student_id' => $student->id,
        ]);

        // The DB default 'pendiente' is applied at the storage layer, so the
        // in-memory model must be refreshed to expose the persisted default.
        $proyecto->refresh();

        $this->assertSame('pendiente', $proyecto->estado);
    }
}
