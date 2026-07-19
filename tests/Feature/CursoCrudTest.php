<?php

namespace Tests\Feature;

use App\Models\AfiCourse;
use App\Models\AfiLevel;
use App\Models\CursoEdicion;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Integration tests for the Cursos CRUD under /gestor/cursos.
 *
 * Mirrors the patterns from FamiliaCrudTest and CohorteCrudTest:
 *   - RefreshDatabase + seed RolesAndPermissionsSeeder in setUp.
 *   - actingAs(adminUser()) for all happy-path tests.
 *   - Inertia assertions check the component name and the data shape
 *     the React view consumes (cursos.data, ediciones_count, etc.).
 */
class CursoCrudTest extends TestCase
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

    private function makeLevel(array $attrs = []): AfiLevel
    {
        return AfiLevel::create(array_merge([
            'slug' => 'affirm-' . uniqid(),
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
        ], $attrs));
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

    private function makeCurso(array $attrs = []): AfiCourse
    {
        // summary_es/summary_en are NOT NULL in the original afi_courses
        // migration; we default them to empty strings so tests can exercise
        // the CRUD paths without depending on the optional summary behavior.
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
            'profesor_id' => $this->makePersona(['nombres' => 'Profesor'])->id,
            'fecha_inicio' => '2026-06-01',
            'estado' => 'activo',
        ], $attrs));
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_cursos(): void
    {
        $this->makeCurso(['name_es' => 'Curso A', 'name_en' => 'Course A', 'order' => 1]);
        $this->makeCurso(['name_es' => 'Curso B', 'name_en' => 'Course B', 'order' => 2]);
        $this->makeCurso(['name_es' => 'Curso C', 'name_en' => 'Course C', 'order' => 3]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cursos');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cursos/Index')
                ->has('cursos.data', 3)
                ->where('cursos.data.0.ediciones_count', 0)
                ->etc()
        );
    }

    public function test_index_search_filters_by_name(): void
    {
        $this->makeCurso(['name_es' => 'Identidad en Cristo', 'name_en' => 'Identity in Christ']);
        $this->makeCurso(['name_es' => 'Liderazgo Servidor', 'name_en' => 'Servant Leadership']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cursos?search=Identidad');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('cursos.data', 1)
                ->where('cursos.data.0.name_es', 'Identidad en Cristo')
                ->etc()
        );
    }

    public function test_index_filters_by_afi_level_id(): void
    {
        $level1 = $this->makeLevel(['name_es' => 'Afírmate', 'name_en' => 'Affirm']);
        $level2 = $this->makeLevel(['slug' => 'form-' . uniqid(), 'name_es' => 'Fórmate', 'name_en' => 'Form', 'order' => 2]);
        $this->makeCurso(['name_es' => 'C1', 'name_en' => 'C1', 'afi_level_id' => $level1->id]);
        $this->makeCurso(['name_es' => 'C2', 'name_en' => 'C2', 'afi_level_id' => $level2->id]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cursos?afi_level_id=' . $level1->id);

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('cursos.data', 1)
                ->where('cursos.data.0.name_es', 'C1')
                ->where('cursos.data.0.afi_level_id', $level1->id)
                ->etc()
        );
    }

    public function test_index_filters_sin_nivel(): void
    {
        $level = $this->makeLevel();
        // Curso with level
        $this->makeCurso(['name_es' => 'Con Nivel', 'name_en' => 'With Level', 'afi_level_id' => $level->id]);
        // Curso without level (afi_level_id explicitly null)
        $this->makeCurso(['name_es' => 'Sin Nivel Único', 'name_en' => 'Without Level Unique', 'afi_level_id' => null]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cursos?afi_level_id=0');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('cursos.data', 1)
                ->where('cursos.data.0.name_es', 'Sin Nivel Único')
                ->where('cursos.data.0.afi_level_id', null)
                ->etc()
        );
    }

    public function test_index_403_without_gestionar_cursos(): void
    {
        $response = $this->actingAs($this->profesorUser())
            ->get('/gestor/cursos');

        $response->assertForbidden();
    }

    public function test_index_shows_ediciones_count(): void
    {
        $curso = $this->makeCurso(['name_es' => 'C1', 'name_en' => 'C1']);
        $this->makeEdicion($curso);
        $this->makeEdicion($curso, ['fecha_inicio' => '2026-07-15']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cursos');

        $response->assertInertia(
            fn ($page) => $page
                ->where('cursos.data.0.ediciones_count', 2)
                ->etc()
        );
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_curso_with_level(): void
    {
        $level = $this->makeLevel();

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cursos', [
                'name_es' => 'Nuevo Curso',
                'name_en' => 'New Course',
                'summary_es' => 'Resumen ES',
                'summary_en' => 'Summary EN',
                'order' => 5,
                'duration_hours' => 20,
                'afi_level_id' => $level->id,
            ]);

        $response->assertRedirect(route('gestor.cursos.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('afi_courses', [
            'name_es' => 'Nuevo Curso',
            'name_en' => 'New Course',
            'summary_es' => 'Resumen ES',
            'summary_en' => 'Summary EN',
            'order' => 5,
            'duration_hours' => 20,
            'afi_level_id' => $level->id,
        ]);
    }

    public function test_store_creates_curso_without_level(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cursos', [
                'name_es' => 'Sin Nivel',
                'name_en' => 'No Level',
                'summary_es' => 'Resumen',
                'summary_en' => 'Summary',
                // afi_level_id omitted
            ]);

        $response->assertRedirect(route('gestor.cursos.index'));

        $curso = AfiCourse::where('name_es', 'Sin Nivel')->first();
        $this->assertNotNull($curso);
        $this->assertNull($curso->afi_level_id);
    }

    public function test_store_accepts_empty_string_for_level_id(): void
    {
        // Forms typically submit "" for an empty select — Laravel's
        // 'nullable' rule converts that to null in the validated array.
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cursos', [
                'name_es' => 'Empty Level',
                'name_en' => 'Empty Level EN',
                'summary_es' => 'Resumen',
                'summary_en' => 'Summary',
                'afi_level_id' => '',
            ]);

        $response->assertRedirect(route('gestor.cursos.index'));

        $curso = AfiCourse::where('name_es', 'Empty Level')->first();
        $this->assertNotNull($curso);
        $this->assertNull($curso->afi_level_id);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/cursos/create')
            ->post('/gestor/cursos', [
                'name_es' => '',
                'name_en' => '',
            ]);

        $response->assertRedirect('/gestor/cursos/create');
        $response->assertSessionHasErrors(['name_es', 'name_en']);
        $this->assertDatabaseCount('afi_courses', 0);
    }

    public function test_store_rejects_invalid_level_id(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/cursos/create')
            ->post('/gestor/cursos', [
                'name_es' => 'Bad Level',
                'name_en' => 'Bad Level',
                'summary_es' => 'Resumen',
                'summary_en' => 'Summary',
                'afi_level_id' => 99999,
            ]);

        $response->assertSessionHasErrors('afi_level_id');
        $this->assertDatabaseMissing('afi_courses', ['name_es' => 'Bad Level']);
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_curso_with_ediciones(): void
    {
        $curso = $this->makeCurso(['name_es' => 'Mostrar', 'name_en' => 'Show']);
        $this->makeEdicion($curso);
        $this->makeEdicion($curso, ['fecha_inicio' => '2026-08-01']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/cursos/{$curso->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cursos/Show')
                ->where('curso.name_es', 'Mostrar')
                ->has('curso.ediciones', 2)
                ->where('curso.ediciones.0.estudiantes_count', 0)
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_curso_fields(): void
    {
        $level = $this->makeLevel();
        $curso = $this->makeCurso([
            'name_es' => 'Old',
            'name_en' => 'Old',
            'afi_level_id' => $level->id,
        ]);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/cursos/{$curso->id}", [
                'name_es' => 'Nuevo',
                'name_en' => 'New',
                'summary_es' => 'Resumen',
                'order' => 7,
                'duration_hours' => 12,
                'afi_level_id' => $level->id,
            ]);

        $response->assertRedirect(route('gestor.cursos.index'));

        $this->assertDatabaseHas('afi_courses', [
            'id' => $curso->id,
            'name_es' => 'Nuevo',
            'name_en' => 'New',
            'summary_es' => 'Resumen',
            'order' => 7,
            'duration_hours' => 12,
        ]);
    }

    public function test_update_can_set_level_to_null(): void
    {
        $level = $this->makeLevel();
        $curso = $this->makeCurso([
            'name_es' => 'Con Nivel',
            'name_en' => 'With Level',
            'afi_level_id' => $level->id,
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/cursos/{$curso->id}", [
                'name_es' => 'Con Nivel',
                'name_en' => 'With Level',
                'afi_level_id' => '',
            ])
            ->assertRedirect(route('gestor.cursos.index'));

        $this->assertDatabaseHas('afi_courses', [
            'id' => $curso->id,
            'afi_level_id' => null,
        ]);
    }

    public function test_update_validates_required_fields(): void
    {
        $curso = $this->makeCurso(['name_es' => 'C', 'name_en' => 'C']);

        $response = $this->actingAs($this->adminUser())
            ->from("/gestor/cursos/{$curso->id}/edit")
            ->put("/gestor/cursos/{$curso->id}", [
                'name_es' => '',
                'name_en' => '',
            ]);

        $response->assertSessionHasErrors(['name_es', 'name_en']);
        $this->assertDatabaseHas('afi_courses', [
            'id' => $curso->id,
            'name_es' => 'C',
        ]);
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_deletes_curso_without_ediciones(): void
    {
        $curso = $this->makeCurso(['name_es' => 'Borrable', 'name_en' => 'Deletable']);

        $this->actingAs($this->adminUser())
            ->delete("/gestor/cursos/{$curso->id}")
            ->assertRedirect(route('gestor.cursos.index'));

        $this->assertDatabaseMissing('afi_courses', ['id' => $curso->id]);
    }

    public function test_destroy_rejects_curso_with_ediciones(): void
    {
        $curso = $this->makeCurso(['name_es' => 'Con Edicion', 'name_en' => 'With Edition']);
        $this->makeEdicion($curso);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.cursos.index'))
            ->delete("/gestor/cursos/{$curso->id}");

        $response->assertRedirect(route('gestor.cursos.index'));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('afi_courses', ['id' => $curso->id]);
    }

    public function test_destroy_403_without_gestionar_cursos(): void
    {
        $curso = $this->makeCurso(['name_es' => 'Protegido', 'name_en' => 'Protected']);

        $response = $this->actingAs($this->profesorUser())
            ->delete("/gestor/cursos/{$curso->id}");

        $response->assertForbidden();
        $this->assertDatabaseHas('afi_courses', ['id' => $curso->id]);
    }
}
