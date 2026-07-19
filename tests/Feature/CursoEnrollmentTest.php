<?php

namespace Tests\Feature;

use App\Models\AfiCourse;
use App\Models\CursoEdicion;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Integration tests for the curso_edicion_estudiante pivot workflow:
 *   - POST .../enroll      (batch enroll, duplicate skip)
 *   - DELETE .../unenroll  (detach a single persona)
 *
 * The enrolled list is rendered on the curso Show page via
 * `curso.ediciones[].estudiantes_count`, which is computed in the
 * controller's show() via loadCount('estudiantes').
 */
class CursoEnrollmentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    private function profesorUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('profesor');
        return $user;
    }

    private function makePersona(array $attrs = []): Persona
    {
        return Persona::create(array_merge([
            'nombres' => 'Test',
            'apellidos' => 'User',
            'email' => uniqid() . '@test.com',
            'bautismo_agua' => false,
            'bautismo_espiritu' => false,
            'se_congrega' => true,
        ], $attrs));
    }

    private function makeCurso(): AfiCourse
    {
        // summary_es/summary_en are NOT NULL in the original afi_courses
        // migration; default to empty strings so direct model creation works.
        return AfiCourse::create([
            'name_es' => 'Curso Test',
            'name_en' => 'Test Course',
            'summary_es' => '',
            'summary_en' => '',
        ]);
    }

    private function makeEdicion(AfiCourse $curso, array $attrs = []): CursoEdicion
    {
        return CursoEdicion::create(array_merge([
            'afi_course_id' => $curso->id,
            'profesor_id' => $this->makePersona(['nombres' => 'Prof'])->id,
            'fecha_inicio' => '2026-06-01',
            'estado' => 'activo',
        ], $attrs));
    }

    // =========================================================
    //  Enroll
    // =========================================================

    public function test_enroll_adds_personas_to_edicion(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $p1 = $this->makePersona(['nombres' => 'Ana', 'email' => 'ana@x.com']);
        $p2 = $this->makePersona(['nombres' => 'Beto', 'email' => 'beto@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [$p1->id, $p2->id],
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertStringContainsString('2 estudiantes inscritos', session('success'));

        $this->assertDatabaseHas('curso_edicion_estudiante', [
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $p1->id,
        ]);
        $this->assertDatabaseHas('curso_edicion_estudiante', [
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $p2->id,
        ]);
        $this->assertSame(2, $edicion->estudiantes()->count());
    }

    public function test_enroll_skips_duplicates(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();

        // Enroll once
        $this->actingAs($this->adminUser())
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [$persona->id],
            ])
            ->assertSessionHas('success');

        $this->assertSame(1, $edicion->estudiantes()->count());

        // Enroll again — same persona should be reported as already enrolled
        $response = $this->actingAs($this->adminUser())
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [$persona->id],
            ]);

        $response->assertSessionHas('success');
        $this->assertStringContainsString('ya estaba', session('success'));
        $this->assertSame(1, $edicion->estudiantes()->count());
    }

    public function test_enroll_mixed_new_and_duplicates_reports_both_counts(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $pExisting = $this->makePersona();
        $pNew = $this->makePersona(['email' => 'new@x.com']);

        // Pre-enroll one persona
        $edicion->estudiantes()->attach($pExisting->id);

        $response = $this->actingAs($this->adminUser())
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [$pExisting->id, $pNew->id],
            ]);

        $response->assertSessionHas('success');
        $this->assertStringContainsString('1 estudiante inscrito', session('success'));
        $this->assertStringContainsString('1 ya estaba', session('success'));
        $this->assertSame(2, $edicion->estudiantes()->count());
    }

    public function test_enroll_validates_persona_ids_required(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.cursos.show', $curso->id))
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [],
            ]);

        $response->assertSessionHasErrors('persona_ids');
        $this->assertSame(0, $edicion->estudiantes()->count());
    }

    public function test_enroll_rejects_invalid_persona_id(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.cursos.show', $curso->id))
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [99999],
            ]);

        $response->assertSessionHasErrors('persona_ids.0');
    }

    // =========================================================
    //  Unenroll
    // =========================================================

    public function test_unenroll_removes_persona(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();
        $edicion->estudiantes()->attach($persona->id);

        $this->assertSame(1, $edicion->estudiantes()->count());

        $response = $this->actingAs($this->adminUser())
            ->delete(route('gestor.cursos.ediciones.unenroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
                'persona' => $persona->id,
            ]));

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertDatabaseMissing('curso_edicion_estudiante', [
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $persona->id,
        ]);
        $this->assertSame(0, $edicion->estudiantes()->count());
    }

    public function test_unenroll_does_not_crash_when_persona_not_enrolled(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();

        // Persona is NOT enrolled — the controller calls detach() which is a no-op
        $response = $this->actingAs($this->adminUser())
            ->delete(route('gestor.cursos.ediciones.unenroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
                'persona' => $persona->id,
            ]));

        $response->assertRedirect();
        $response->assertSessionHas('success');
    }

    // =========================================================
    //  Show displays enrolled list
    // =========================================================

    public function test_edicion_show_displays_estudiantes_via_curso_show(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $p1 = $this->makePersona(['nombres' => 'Ana', 'apellidos' => 'Ape', 'email' => 'ana@x.com']);
        $p2 = $this->makePersona(['nombres' => 'Beto', 'apellidos' => 'Bpe', 'email' => 'beto@x.com']);
        $edicion->estudiantes()->attach($p1->id);
        $edicion->estudiantes()->attach($p2->id);

        $response = $this->actingAs($this->adminUser())
            ->get(route('gestor.cursos.show', $curso->id));

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cursos/Show')
                ->where('curso.ediciones.0.estudiantes_count', 2)
                ->where('curso.ediciones.0.id', $edicion->id)
                ->etc()
        );
    }

    public function test_edicion_with_no_estudiantes_shows_zero_count(): void
    {
        $curso = $this->makeCurso();
        $this->makeEdicion($curso);

        $response = $this->actingAs($this->adminUser())
            ->get(route('gestor.cursos.show', $curso->id));

        $response->assertInertia(
            fn ($page) => $page
                ->where('curso.ediciones.0.estudiantes_count', 0)
                ->etc()
        );
    }

    // =========================================================
    //  Permission gating
    // =========================================================

    public function test_enroll_403_without_gestionar_cursos(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();

        $response = $this->actingAs($this->profesorUser())
            ->post(route('gestor.cursos.ediciones.enroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
            ]), [
                'persona_ids' => [$persona->id],
            ]);

        $response->assertForbidden();
        $this->assertSame(0, $edicion->estudiantes()->count());
    }

    public function test_unenroll_403_without_gestionar_cursos(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();
        $edicion->estudiantes()->attach($persona->id);

        $response = $this->actingAs($this->profesorUser())
            ->delete(route('gestor.cursos.ediciones.unenroll', [
                'curso' => $curso->id,
                'edicion' => $edicion->id,
                'persona' => $persona->id,
            ]));

        $response->assertForbidden();
        // The pivot should still be there because the request was forbidden
        $this->assertDatabaseHas('curso_edicion_estudiante', [
            'curso_edicion_id' => $edicion->id,
            'persona_id' => $persona->id,
        ]);
    }
}
