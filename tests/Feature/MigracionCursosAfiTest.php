<?php

namespace Tests\Feature;

use App\Models\AfiCourse;
use App\Models\AfiLevel;
use App\Models\CursoEdicion;
use App\Models\CursoEdicionEstudiante;
use App\Models\Persona;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Work Unit 1 schema verification: Migrations & Models for the
 * modulo-cursos-afi change.
 *
 * Covers:
 *  - curso_ediciones table exists with the expected columns and FKs
 *  - curso_edicion_estudiante pivot exists with unique constraint
 *  - afi_courses.afi_level_id is nullable
 *  - models instantiate and relationships resolve
 */
class MigracionCursosAfiTest extends TestCase
{
    use RefreshDatabase;

    // =========================================================
    //  Schema — curso_ediciones
    // =========================================================

    public function test_curso_ediciones_table_exists(): void
    {
        $this->assertTrue(
            Schema::hasTable('curso_ediciones'),
            'curso_ediciones table MUST exist after migrations run.'
        );
    }

    public function test_curso_ediciones_has_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'id'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'afi_course_id'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'profesor_id'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'fecha_inicio'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'fecha_fin'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'ubicacion'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'estado'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'capacidad_maxima'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'created_at'));
        $this->assertTrue(Schema::hasColumn('curso_ediciones', 'updated_at'));
    }

    public function test_curso_ediciones_estado_defaults_to_activo(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);

        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);

        // The DB default 'activo' is applied at the storage layer, so the
        // in-memory model must be refreshed to expose the persisted default.
        $edicion->refresh();

        $this->assertSame('activo', $edicion->estado);
    }

    public function test_curso_ediciones_fecha_fin_is_nullable(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);

        // fecha_fin omitted entirely — must persist as NULL.
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);

        $this->assertNull($edicion->fecha_fin);
    }

    public function test_curso_ediciones_fecha_columns_are_dates(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
            'fecha_fin' => '2026-09-01',
        ]);

        $this->assertInstanceOf(\Illuminate\Support\Carbon::class, $edicion->fecha_inicio);
        $this->assertInstanceOf(\Illuminate\Support\Carbon::class, $edicion->fecha_fin);
    }

    public function test_curso_ediciones_capacidad_maxima_is_integer(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
            'capacidad_maxima' => '25',  // string, must cast to int
        ]);

        $this->assertIsInt($edicion->capacidad_maxima);
        $this->assertSame(25, $edicion->capacidad_maxima);
    }

    public function test_curso_ediciones_profesor_id_is_nullable(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);

        // Without profesor_id, must persist as NULL (no FK violation).
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);

        $this->assertNull($edicion->profesor_id);
    }

    public function test_curso_ediciones_cascade_deletes_with_course(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);

        $course->delete();

        $this->assertSame(0, CursoEdicion::query()->count());
    }

    // =========================================================
    //  Schema — curso_edicion_estudiante (pivot)
    // =========================================================

    public function test_curso_edicion_estudiante_table_exists(): void
    {
        $this->assertTrue(
            Schema::hasTable('curso_edicion_estudiante'),
            'curso_edicion_estudiante pivot MUST exist after migrations run.'
        );
    }

    public function test_curso_edicion_estudiante_has_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumn('curso_edicion_estudiante', 'id'));
        $this->assertTrue(Schema::hasColumn('curso_edicion_estudiante', 'curso_edicion_id'));
        $this->assertTrue(Schema::hasColumn('curso_edicion_estudiante', 'persona_id'));
        $this->assertTrue(Schema::hasColumn('curso_edicion_estudiante', 'created_at'));
        $this->assertTrue(Schema::hasColumn('curso_edicion_estudiante', 'updated_at'));
    }

    public function test_curso_edicion_estudiante_unique_constraint_enforced(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $persona = $this->makePersona();
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);

        CursoEdicionEstudiante::create([
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $persona->id,
        ]);

        // Same (edicion, persona) pair MUST fail at the DB layer.
        $this->expectException(QueryException::class);
        CursoEdicionEstudiante::create([
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $persona->id,
        ]);
    }

    public function test_curso_edicion_estudiante_cascade_deletes_with_edicion(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $persona = $this->makePersona();
        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);
        CursoEdicionEstudiante::create([
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $persona->id,
        ]);

        $edicion->delete();

        $this->assertSame(0, CursoEdicionEstudiante::query()->count());
    }

    // =========================================================
    //  Schema — afi_courses (alteration)
    // =========================================================

    public function test_afi_courses_afi_level_id_is_nullable(): void
    {
        $course = AfiCourse::create([
            // No afi_level_id — the column MUST accept NULL.
            'name_es' => 'Curso sin nivel',
            'name_en' => 'Course without level',
            'summary_es' => 'desc',
            'summary_en' => 'desc',
        ]);

        $this->assertNull($course->afi_level_id);
    }

    public function test_afi_courses_afi_level_id_set_null_on_level_delete(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $this->assertSame($level->id, $course->afi_level_id);

        $level->delete();

        $course->refresh();
        $this->assertNull($course->afi_level_id, 'Deleting the level MUST set afi_level_id to NULL, not delete the course.');
    }

    // =========================================================
    //  Model — relationships
    // =========================================================

    public function test_curso_edicion_relationships_resolve(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);
        $profesor = $this->makePersona();
        $estudiante = $this->makePersona();

        $edicion = CursoEdicion::create([
            'afi_course_id' => $course->id,
            'profesor_id' => $profesor->id,
            'fecha_inicio' => '2026-08-01',
        ]);
        $edicion->estudiantes()->attach($estudiante->id);

        $this->assertSame($course->id, $edicion->curso->id);
        $this->assertSame($profesor->id, $edicion->profesor->id);
        $this->assertSame(1, $edicion->estudiantes->count());
        $this->assertSame($estudiante->id, $edicion->estudiantes->first()->id);
    }

    public function test_afi_course_ediciones_relationship_returns_collection(): void
    {
        $level = $this->makeLevel();
        $course = $this->makeCourse($level->id);

        $this->assertCount(0, $course->ediciones);

        CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-08-01',
        ]);
        CursoEdicion::create([
            'afi_course_id' => $course->id,
            'fecha_inicio' => '2026-09-01',
        ]);

        $this->assertCount(2, $course->fresh()->ediciones);
    }

    // =========================================================
    //  Helpers
    // =========================================================

    private function makeLevel(): AfiLevel
    {
        return AfiLevel::create([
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
    }

    private function makeCourse(?int $levelId = null): AfiCourse
    {
        return AfiCourse::create([
            'afi_level_id' => $levelId,
            'name_es' => 'Curso Test',
            'name_en' => 'Test Course',
            'summary_es' => 'desc',
            'summary_en' => 'desc',
        ]);
    }

    private function makePersona(string $nombre = 'Test'): Persona
    {
        return Persona::create([
            'nombres' => $nombre,
            'apellidos' => 'User',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }
}
