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

    private function makeModulo(AfiLevel $level): \App\Models\Modulo
    {
        return \App\Models\Modulo::create([
            'nombre' => 'Modulo-' . uniqid(),
            'afi_level_id' => $level->id,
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
        $modulo = $this->makeModulo($level);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'modulo_id' => $modulo->id,
                'calificacion' => 75,
                'estado' => 'pendiente',
                'retroalimentacion' => 'Excelente trabajo',
            ]);

        $response->assertRedirect(route('gestor.proyectos.index'));
        $this->assertDatabaseHas('proyectos', [
            'afi_student_id' => $student->id,
            'modulo_id' => $modulo->id,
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
        $modulo = $this->makeModulo($level);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'modulo_id' => $modulo->id,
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
        $modulo = $this->makeModulo($level);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'modulo_id' => $modulo->id,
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
        $modulo = $this->makeModulo($level);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'modulo_id' => $modulo->id,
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

    // =========================================================
    //  Module chain (AFI v2) — modulo_id required
    // =========================================================

    public function test_store_requires_modulo_id(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.proyectos.create'))
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'calificacion' => 75,
                'estado' => 'pendiente',
                'retroalimentacion' => 'algo',
            ]);

        $response->assertSessionHasErrors('modulo_id');
    }

    public function test_store_persists_modulo_id(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = $this->makeStudent($level, $cohorte, $persona);
        $modulo = \App\Models\Modulo::create([
            'nombre' => 'Sanidad Interior',
            'afi_level_id' => $level->id,
        ]);

        $this->actingAs($this->adminUser())
            ->post('/gestor/proyectos', [
                'afi_student_id' => $student->id,
                'modulo_id' => $modulo->id,
                'calificacion' => 90,
                'estado' => 'pendiente',
                'retroalimentacion' => 'algo',
            ])
            ->assertRedirect(route('gestor.proyectos.index'));

        $this->assertDatabaseHas('proyectos', [
            'afi_student_id' => $student->id,
            'modulo_id' => $modulo->id,
        ]);
    }

    public function test_index_filters_by_modulo_id(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['email' => 'p1@x.com']);
        $p2 = $this->makePersona(['email' => 'p2@x.com']);
        $s1 = $this->makeStudent($level, $cohorte, $p1);
        $s2 = $this->makeStudent($level, $cohorte, $p2);
        $mod1 = \App\Models\Modulo::create(['nombre' => 'M1', 'afi_level_id' => $level->id]);
        $mod2 = \App\Models\Modulo::create(['nombre' => 'M2', 'afi_level_id' => $level->id]);
        Proyecto::create(['afi_student_id' => $s1->id, 'modulo_id' => $mod1->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r1']);
        Proyecto::create(['afi_student_id' => $s2->id, 'modulo_id' => $mod2->id, 'estado' => 'pendiente', 'retroalimentacion' => 'r2']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/proyectos?modulo_id={$mod1->id}");

        $response->assertInertia(
            fn ($page) => $page->has('proyectos.data', 1)
                ->where('proyectos.data.0.modulo_id', $mod1->id)
                ->etc()
        );
    }

    public function test_create_filters_cohortes_by_module_level(): void
    {
        $levelA = $this->makeLevel();
        $levelB = AfiLevel::create([
            'slug' => 'form-' . uniqid(),
            'order' => 2,
            'color_token' => 'yellow',
            'icon_name' => 'Flame',
            'name_es' => 'Fórmate',
            'name_en' => 'Form',
            'tagline_es' => 't',
            'tagline_en' => 't',
            'description_es' => 'd',
            'description_en' => 'd',
            'duration_weeks' => 8,
        ]);
        $cA = $this->makeCohorte($levelA, 'Cohorte A');
        $cB = $this->makeCohorte($levelB, 'Cohorte B');
        $moduloA = \App\Models\Modulo::create(['nombre' => 'Mod A', 'afi_level_id' => $levelA->id]);

        $response = $this->actingAs($this->adminUser())
            ->get(route('gestor.proyectos.create', ['modulo_id' => $moduloA->id]));

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Proyectos/Create')
                ->where('modulo_id', $moduloA->id)
                ->has('cohortes', 1)
                ->where('cohortes.0.id', $cA->id)
                ->etc()
        );
    }
}
