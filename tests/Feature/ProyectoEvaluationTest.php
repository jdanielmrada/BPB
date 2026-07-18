<?php

namespace Tests\Feature;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use App\Models\Proyecto;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProyectoEvaluationTest extends TestCase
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

    private function makePersona(array $attrs = []): Persona
    {
        return Persona::create(array_merge([
            'nombres' => 'A',
            'apellidos' => 'B',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ], $attrs));
    }

    private function makeCohorte(AfiLevel $level, string $nombre = 'C1'): Cohorte
    {
        return Cohorte::create([
            'nombre' => $nombre,
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);
    }

    private function makeStudent(AfiLevel $level, Cohorte $cohorte, Persona $persona): AfiStudent
    {
        return AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_lists_proyectos_with_estudiante_name(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona(['nombres' => 'Test', 'email' => 't@x.com']);
        $student = $this->makeStudent($level, $cohorte, $persona);
        Proyecto::create([
            'afi_student_id' => $student->id,
            'calificacion' => 85,
            'estado' => 'aprobado',
            'retroalimentacion' => 'Buen trabajo',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/proyectos');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Proyectos/Index')
                ->has('proyectos.data', 1)
                ->where('proyectos.data.0.calificacion', 85)
                ->where('proyectos.data.0.estado', 'aprobado')
                ->where('proyectos.data.0.afi_student.persona.nombres', 'Test')
                ->etc()
        );
    }

    public function test_index_filters_by_cohorte_id(): void
    {
        $level = $this->makeLevel();
        $c1 = $this->makeCohorte($level, 'C1');
        $c2 = $this->makeCohorte($level, 'C2');
        $p1 = $this->makePersona(['email' => 'p1@x.com']);
        $p2 = $this->makePersona(['email' => 'p2@x.com']);
        $s1 = $this->makeStudent($level, $c1, $p1);
        $s2 = $this->makeStudent($level, $c2, $p2);
        Proyecto::create(['afi_student_id' => $s1->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r']);
        Proyecto::create(['afi_student_id' => $s2->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/proyectos?cohorte_id={$c1->id}");

        $response->assertInertia(
            fn ($page) => $page->has('proyectos.data', 1)->etc()
        );
    }

    public function test_index_filters_by_afi_student_id(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['email' => 'p1@x.com']);
        $p2 = $this->makePersona(['email' => 'p2@x.com']);
        $s1 = $this->makeStudent($level, $cohorte, $p1);
        $s2 = $this->makeStudent($level, $cohorte, $p2);
        Proyecto::create(['afi_student_id' => $s1->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r1']);
        Proyecto::create(['afi_student_id' => $s2->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r2']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/proyectos?afi_student_id={$s1->id}");

        $response->assertInertia(
            fn ($page) => $page->has('proyectos.data', 1)->etc()
        );
    }

    public function test_index_403_without_evaluar_proyecto(): void
    {
        $user = User::factory()->create();
        $user->assignRole('estudiante');

        $response = $this->actingAs($user)->get('/gestor/proyectos');

        $response->assertForbidden();
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_evaluation_with_valid_data(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'calificacion' => 75,
                'estado' => 'pendiente',
                'retroalimentacion' => 'Excelente trabajo',
            ]);

        $response->assertRedirect(route('gestor.proyectos.index'));
        $this->assertDatabaseHas('proyectos', [
            'afi_student_id' => $student->id,
            'calificacion' => 75,
            'estado' => 'pendiente',
        ]);
    }

    public function test_store_validates_calificacion_0_to_100(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'calificacion' => 150,
                'estado' => 'pendiente',
                'retroalimentacion' => 'algo',
            ]);

        $response->assertSessionHasErrors('calificacion');
    }

    public function test_store_validates_estado_in_enum(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'calificacion' => 50,
                'estado' => 'invalid',
                'retroalimentacion' => 'algo',
            ]);

        $response->assertSessionHasErrors('estado');
    }

    public function test_store_requires_retroalimentacion(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'calificacion' => 50,
                'estado' => 'pendiente',
            ]);

        $response->assertSessionHasErrors('retroalimentacion');
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_calificacion_and_retroalimentacion(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);
        $proyecto = Proyecto::create([
            'afi_student_id' => $student->id,
            'calificacion' => 50,
            'estado' => 'pendiente',
            'retroalimentacion' => 'initial',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/proyectos/{$proyecto->id}", [
                'calificacion' => 90,
                'estado' => 'pendiente',
                'retroalimentacion' => 'updated feedback',
            ])
            ->assertRedirect(route('gestor.proyectos.index'));

        $this->assertDatabaseHas('proyectos', [
            'id' => $proyecto->id,
            'calificacion' => 90,
            'retroalimentacion' => 'updated feedback',
        ]);
    }

    public function test_update_allows_transition_pendiente_to_aprobado(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);
        $proyecto = Proyecto::create([
            'afi_student_id' => $student->id,
            'calificacion' => 50,
            'estado' => 'pendiente',
            'retroalimentacion' => 'r',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/proyectos/{$proyecto->id}", [
                'calificacion' => 50,
                'estado' => 'aprobado',
                'retroalimentacion' => 'r',
            ])
            ->assertRedirect(route('gestor.proyectos.index'));

        $this->assertDatabaseHas('proyectos', [
            'id' => $proyecto->id,
            'estado' => 'aprobado',
        ]);
    }

    public function test_update_allows_transition_pendiente_to_reprobado(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);
        $proyecto = Proyecto::create([
            'afi_student_id' => $student->id,
            'calificacion' => 30,
            'estado' => 'pendiente',
            'retroalimentacion' => 'r',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/proyectos/{$proyecto->id}", [
                'calificacion' => 30,
                'estado' => 'reprobado',
                'retroalimentacion' => 'r',
            ])
            ->assertRedirect(route('gestor.proyectos.index'));

        $this->assertDatabaseHas('proyectos', [
            'id' => $proyecto->id,
            'estado' => 'reprobado',
        ]);
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_proyecto_with_relations(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona(['nombres' => 'Student']);
        $student = $this->makeStudent($level, $cohorte, $persona);
        $proyecto = Proyecto::create([
            'afi_student_id' => $student->id,
            'calificacion' => 88,
            'estado' => 'aprobado',
            'retroalimentacion' => 'Great work',
            'url_archivo' => 'https://example.com/file.pdf',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/proyectos/{$proyecto->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Proyectos/Show')
                ->where('proyecto.calificacion', 88)
                ->where('proyecto.estado', 'aprobado')
                ->where('proyecto.afi_student.persona.nombres', 'Student')
                ->etc()
        );
    }
}
