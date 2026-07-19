<?php

namespace Tests\Feature;

use App\Models\AfiCourse;
use App\Models\CargosMentores;
use App\Models\CursoEdicion;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Integration tests for the nested Ediciones CRUD under
 * /gestor/cursos/{curso}/ediciones.
 *
 * The route model binding uses {curso} for the parent AfiCourse
 * and {edicion} for the child CursoEdicion. All routes are gated
 * by `can:gestionar_cursos`.
 */
class CursoEdicionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        // CargosMentores powers the profesor dropdown in the create/edit
        // forms. Seed the two cargos the controller filters by.
        CargosMentores::firstOrCreate(['cargo' => 'Pastor']);
        CargosMentores::firstOrCreate(['cargo' => 'Líder']);
    }

    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    private function superadminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('superadmin');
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

    private function makeProfesor(array $attrs = []): Persona
    {
        return $this->makePersona(array_merge([
            'cargo' => 'Pastor',
            'nombres' => 'Pastor',
        ], $attrs));
    }

    private function makeCurso(array $attrs = []): AfiCourse
    {
        // summary_es/summary_en are NOT NULL in the original afi_courses
        // migration; default to empty strings so direct model creation works.
        return AfiCourse::create(array_merge([
            'name_es' => 'Curso Test',
            'name_en' => 'Test Course',
            'summary_es' => '',
            'summary_en' => '',
        ], $attrs));
    }

    private function makeEdicion(AfiCourse $curso, array $attrs = []): CursoEdicion
    {
        return CursoEdicion::create(array_merge([
            'afi_course_id' => $curso->id,
            'profesor_id' => $this->makeProfesor()->id,
            'fecha_inicio' => '2026-06-01',
            'estado' => 'activo',
        ], $attrs));
    }

    // =========================================================
    //  Create form
    // =========================================================

    public function test_create_form_shows_profesor_dropdown(): void
    {
        $curso = $this->makeCurso();
        $this->makeProfesor(['nombres' => 'Juan', 'apellidos' => 'Pérez', 'email' => 'jp@x.com']);
        $this->makePersona(['nombres' => 'Sin Cargo', 'email' => 'sc@x.com']); // not in cargos_mentores

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/cursos/{$curso->id}/ediciones/create");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cursos/Ediciones/Create')
                ->where('curso.id', $curso->id)
                ->has('profesores', 1)
                ->where('profesores.0.nombres', 'Juan')
                ->etc()
        );
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_edicion(): void
    {
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();

        $response = $this->actingAs($this->adminUser())
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-09-01',
                'fecha_fin' => '2026-12-15',
                'profesor_id' => $profesor->id,
                'ubicacion' => 'Sala A',
                'capacidad_maxima' => 25,
                'estado' => 'activo',
            ]);

        $response->assertRedirect(route('gestor.cursos.show', $curso->id));
        $response->assertSessionHas('success');

        // SQLite stores the date with a zero time component, so use
        // model refresh + format to compare dates reliably.
        $edicion = CursoEdicion::where('afi_course_id', $curso->id)->first();
        $this->assertNotNull($edicion);
        $this->assertSame('2026-09-01', $edicion->fecha_inicio->format('Y-m-d'));
        $this->assertSame('2026-12-15', $edicion->fecha_fin->format('Y-m-d'));
        $this->assertSame($profesor->id, $edicion->profesor_id);
        $this->assertSame('Sala A', $edicion->ubicacion);
        $this->assertSame(25, $edicion->capacidad_maxima);
        $this->assertSame('activo', $edicion->estado);
    }

    public function test_store_validates_fecha_fin_after_fecha_inicio(): void
    {
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();

        $response = $this->actingAs($this->adminUser())
            ->from("/gestor/cursos/{$curso->id}/ediciones/create")
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-06-01',
                'fecha_fin' => '2026-05-01', // before fecha_inicio
                'profesor_id' => $profesor->id,
                'estado' => 'activo',
            ]);

        $response->assertSessionHasErrors('fecha_fin');
        $this->assertDatabaseCount('curso_ediciones', 0);
    }

    public function test_store_validates_required_fields(): void
    {
        $curso = $this->makeCurso();

        $response = $this->actingAs($this->adminUser())
            ->from("/gestor/cursos/{$curso->id}/ediciones/create")
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '',
                'profesor_id' => '',
            ]);

        $response->assertSessionHasErrors(['fecha_inicio', 'profesor_id']);
        $this->assertDatabaseCount('curso_ediciones', 0);
    }

    public function test_store_accepts_null_fecha_fin(): void
    {
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();

        $response = $this->actingAs($this->adminUser())
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-09-01',
                'fecha_fin' => null,
                'profesor_id' => $profesor->id,
                'estado' => 'activo',
            ]);

        $response->assertRedirect(route('gestor.cursos.show', $curso->id));

        $edicion = CursoEdicion::where('afi_course_id', $curso->id)->first();
        $this->assertNotNull($edicion);
        $this->assertNull($edicion->fecha_fin);
    }

    public function test_store_rejects_invalid_profesor(): void
    {
        $curso = $this->makeCurso();

        $response = $this->actingAs($this->adminUser())
            ->from("/gestor/cursos/{$curso->id}/ediciones/create")
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-09-01',
                'profesor_id' => 99999,
                'estado' => 'activo',
            ]);

        $response->assertSessionHasErrors('profesor_id');
    }

    // =========================================================
    //  Edit form
    // =========================================================

    public function test_edit_form_prepopulates(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso, [
            'fecha_inicio' => '2026-09-01',
            'fecha_fin' => '2026-12-15',
            'ubicacion' => 'Sala B',
            'capacidad_maxima' => 30,
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}/edit");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cursos/Ediciones/Edit')
                ->where('edicion.id', $edicion->id)
                ->where('edicion.ubicacion', 'Sala B')
                ->where('edicion.capacidad_maxima', 30)
                ->where('curso.id', $curso->id)
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_edicion_fields(): void
    {
        $curso = $this->makeCurso();
        $oldProfesor = $this->makeProfesor(['nombres' => 'Old', 'email' => 'old@x.com']);
        $newProfesor = $this->makeProfesor(['nombres' => 'New', 'email' => 'new@x.com']);
        $edicion = $this->makeEdicion($curso, ['profesor_id' => $oldProfesor->id]);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}", [
                'fecha_inicio' => '2026-10-01',
                'fecha_fin' => '2027-01-15',
                'profesor_id' => $newProfesor->id,
                'ubicacion' => 'Sala C',
                'capacidad_maxima' => 40,
                'estado' => 'inactivo',
            ]);

        $response->assertRedirect(route('gestor.cursos.show', $curso->id));

        $edicion->refresh();
        $this->assertSame('2026-10-01', $edicion->fecha_inicio->format('Y-m-d'));
        $this->assertSame('2027-01-15', $edicion->fecha_fin->format('Y-m-d'));
        $this->assertSame($newProfesor->id, $edicion->profesor_id);
        $this->assertSame('Sala C', $edicion->ubicacion);
        $this->assertSame(40, $edicion->capacidad_maxima);
        $this->assertSame('inactivo', $edicion->estado);
    }

    public function test_update_validates_fecha_fin_after_fecha_inicio(): void
    {
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();
        $edicion = $this->makeEdicion($curso);

        $response = $this->actingAs($this->adminUser())
            ->from("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}/edit")
            ->put("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}", [
                'fecha_inicio' => '2026-09-01',
                'fecha_fin' => '2026-08-15',
                'profesor_id' => $profesor->id,
                'estado' => 'activo',
            ]);

        $response->assertSessionHasErrors('fecha_fin');
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_deletes_empty_edicion(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $this->actingAs($this->adminUser())
            ->delete("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}")
            ->assertRedirect(route('gestor.cursos.show', $curso->id));

        $this->assertDatabaseMissing('curso_ediciones', ['id' => $edicion->id]);
    }

    public function test_destroy_rejects_edicion_with_estudiantes(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);
        $persona = $this->makePersona();
        $edicion->estudiantes()->attach($persona->id);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.cursos.show', $curso->id))
            ->delete("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}");

        $response->assertRedirect(route('gestor.cursos.show', $curso->id));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('curso_ediciones', ['id' => $edicion->id]);
    }

    // =========================================================
    //  Nested routes & authorization
    // =========================================================

    public function test_nested_routes_require_curso_context(): void
    {
        // The URLs only make sense as /cursos/{curso}/ediciones/{edicion}/...
        // The route list reflects that — there is NO top-level ediciones
        // resource. Verify by generating the URL through the named route
        // and asserting the parent course is in the path.
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $url = route('gestor.cursos.ediciones.update', [
            'curso' => $curso->id,
            'edicion' => $edicion->id,
        ]);

        $this->assertStringContainsString("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}", $url);
    }

    public function test_403_without_gestionar_cursos_on_store(): void
    {
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();

        $response = $this->actingAs($this->profesorUser())
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-09-01',
                'profesor_id' => $profesor->id,
                'estado' => 'activo',
            ]);

        $response->assertForbidden();
        $this->assertDatabaseCount('curso_ediciones', 0);
    }

    public function test_403_without_gestionar_cursos_on_edit(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $response = $this->actingAs($this->profesorUser())
            ->get("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}/edit");

        $response->assertForbidden();
    }

    public function test_403_without_gestionar_cursos_on_destroy(): void
    {
        $curso = $this->makeCurso();
        $edicion = $this->makeEdicion($curso);

        $response = $this->actingAs($this->profesorUser())
            ->delete("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}");

        $response->assertForbidden();
        $this->assertDatabaseHas('curso_ediciones', ['id' => $edicion->id]);
    }

    public function test_superadmin_can_access_all_edicion_routes(): void
    {
        $superadmin = $this->superadminUser();
        $curso = $this->makeCurso();
        $profesor = $this->makeProfesor();
        $edicion = $this->makeEdicion($curso);

        // GET create
        $this->actingAs($superadmin)
            ->get("/gestor/cursos/{$curso->id}/ediciones/create")
            ->assertOk();

        // POST store
        $this->actingAs($superadmin)
            ->post("/gestor/cursos/{$curso->id}/ediciones", [
                'fecha_inicio' => '2026-10-01',
                'profesor_id' => $profesor->id,
                'estado' => 'activo',
            ])
            ->assertRedirect();

        // GET edit
        $this->actingAs($superadmin)
            ->get("/gestor/cursos/{$curso->id}/ediciones/{$edicion->id}/edit")
            ->assertOk();
    }
}
