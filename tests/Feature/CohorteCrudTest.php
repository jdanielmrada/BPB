<?php

namespace Tests\Feature;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CohorteCrudTest extends TestCase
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

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_cohortes_with_estudiantes_count(): void
    {
        $level = $this->makeLevel();
        Cohorte::create(['nombre' => 'Cohorte A', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        Cohorte::create(['nombre' => 'Cohorte B', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-08-01', 'activa' => true]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cohortes');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cohortes/Index')
                ->has('cohortes.data', 2)
                ->where('cohortes.data.0.estudiantes_count', 0)
                ->etc()
        );
    }

    public function test_index_search_filters_by_nombre(): void
    {
        $level = $this->makeLevel();
        Cohorte::create(['nombre' => 'Afirm 2026', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        Cohorte::create(['nombre' => 'Form 2026', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-08-01', 'activa' => true]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cohortes?search=Afirm');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page->has('cohortes.data', 1)->etc()
        );
    }

    public function test_index_filters_by_afi_level_id(): void
    {
        $level1 = $this->makeLevel();
        $level2 = AfiLevel::create([
            'slug' => 'form',
            'order' => 2,
            'color_token' => 'yellow',
            'icon_name' => 'Flame',
            'name_es' => 'Form',
            'name_en' => 'Form',
            'tagline_es' => 'tag',
            'tagline_en' => 'tag',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 12,
        ]);
        Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level1->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        Cohorte::create(['nombre' => 'C2', 'afi_level_id' => $level2->id, 'fecha_inicio' => '2026-08-01', 'activa' => true]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cohortes?afi_level_id=' . $level1->id);

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page->has('cohortes.data', 1)->where('cohortes.data.0.nombre', 'C1')->etc()
        );
    }

    public function test_index_shows_estudiantes_count(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        $p1 = $this->makePersona(['nombres' => 'P1', 'apellidos' => 'Ap1']);
        $p2 = $this->makePersona(['nombres' => 'P2', 'apellidos' => 'Ap2', 'email' => 'p2@x.com']);
        AfiStudent::create(['persona_id' => $p1->id, 'afi_level_id' => $level->id, 'cohorte_id' => $cohorte->id, 'joined_at' => '2026-01-01']);
        AfiStudent::create(['persona_id' => $p2->id, 'afi_level_id' => $level->id, 'cohorte_id' => $cohorte->id, 'joined_at' => '2026-01-01']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cohortes');

        $response->assertInertia(
            fn ($page) => $page->where('cohortes.data.0.estudiantes_count', 2)->etc()
        );
    }

    public function test_index_403_without_ver_afi(): void
    {
        $user = User::factory()->create();
        // No role assigned.

        $response = $this->actingAs($user)->get('/gestor/cohortes');

        $response->assertForbidden();
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_cohorte_with_nivel_and_date(): void
    {
        $level = $this->makeLevel();

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cohortes', [
                'nombre' => 'Cohorte Test',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.cohortes.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('cohortes', [
            'nombre' => 'Cohorte Test',
            'afi_level_id' => $level->id,
            'activa' => 1,
        ]);
        $this->assertNotNull(Cohorte::where('nombre', 'Cohorte Test')->whereDate('fecha_inicio', '2026-02-01')->first());
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/cohortes/create')
            ->post('/gestor/cohortes', []);

        $response->assertRedirect('/gestor/cohortes/create');
        $response->assertSessionHasErrors(['nombre', 'afi_level_id', 'fecha_inicio']);
    }

    public function test_store_403_without_inscribir_estudiante(): void
    {
        $user = User::factory()->create();
        $user->assignRole('estudiante'); // Only has ver_afi and ver_eventos

        $level = $this->makeLevel();

        $response = $this->actingAs($user)
            ->post('/gestor/cohortes', [
                'nombre' => 'Cohorte Test',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
            ]);

        $response->assertForbidden();
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_cohorte_with_estudiantes(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        $persona = $this->makePersona();
        $mentor = $this->makePersona(['nombres' => 'M', 'apellidos' => 'T', 'email' => 'm@x.com']);
        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'mentor_id' => $mentor->id,
            'joined_at' => '2026-01-01',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/cohortes/{$cohorte->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cohortes/Show')
                ->where('cohorte.nombre', 'C1')
                ->has('cohorte.estudiantes', 1)
                ->where('cohorte.estudiantes.0.persona.nombres', 'A')
                ->where('cohorte.estudiantes.0.mentor.nombres', 'M')
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_nombre_and_fecha_inicio(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'Old', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/cohortes/{$cohorte->id}", [
                'nombre' => 'New',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-09-01',
                'activa' => true,
            ]);

        $response->assertRedirect(route('gestor.cohortes.index'));
        $this->assertDatabaseHas('cohortes', [
            'id' => $cohorte->id,
            'nombre' => 'New',
        ]);
        $cohorte->refresh();
        $this->assertSame('2026-09-01', $cohorte->fecha_inicio->format('Y-m-d'));
    }

    public function test_update_toggles_activa_to_false(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/cohortes/{$cohorte->id}", [
                'nombre' => 'C1',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
                'activa' => false,
            ])
            ->assertRedirect(route('gestor.cohortes.index'));

        $this->assertDatabaseHas('cohortes', ['id' => $cohorte->id, 'activa' => 0]);
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_deletes_empty_cohorte(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);

        $superadmin = User::factory()->create();
        $superadmin->assignRole('superadmin');

        $this->actingAs($superadmin)
            ->delete("/gestor/cohortes/{$cohorte->id}")
            ->assertRedirect(route('gestor.cohortes.index'));

        $this->assertDatabaseMissing('cohortes', ['id' => $cohorte->id]);
    }

    public function test_destroy_422_when_cohorte_has_estudiantes(): void
    {
        $level = $this->makeLevel();
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);
        $persona = $this->makePersona();
        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        $superadmin = User::factory()->create();
        $superadmin->assignRole('superadmin');

        $response = $this->actingAs($superadmin)
            ->from(route('gestor.cohortes.index'))
            ->delete("/gestor/cohortes/{$cohorte->id}");

        $response->assertRedirect(route('gestor.cohortes.index'));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('cohortes', ['id' => $cohorte->id]);
    }

    // =========================================================
    //  Profesor + seccion (AFI v2)
    // =========================================================

    public function test_store_creates_cohorte_with_profesor_and_seccion(): void
    {
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'Profe', 'email' => 'profe@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cohortes', [
                'nombre' => 'Cohorte Profe',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
                'profesor_id' => $profesor->id,
                'seccion' => 'A',
            ]);

        $response->assertRedirect(route('gestor.cohortes.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('cohortes', [
            'nombre' => 'Cohorte Profe',
            'profesor_id' => $profesor->id,
            'seccion' => 'A',
        ]);
    }

    public function test_store_accepts_null_profesor_and_seccion(): void
    {
        $level = $this->makeLevel();

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/cohortes', [
                'nombre' => 'Cohorte Sin Profe',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.cohortes.index'));
        $cohorte = Cohorte::where('nombre', 'Cohorte Sin Profe')->first();
        $this->assertNotNull($cohorte);
        $this->assertNull($cohorte->profesor_id);
        $this->assertNull($cohorte->seccion);
    }

    public function test_update_changes_profesor_and_seccion(): void
    {
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'P1', 'email' => 'p1@x.com']);
        $cohorte = Cohorte::create(['nombre' => 'C1', 'afi_level_id' => $level->id, 'fecha_inicio' => '2026-02-01', 'activa' => true]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/cohortes/{$cohorte->id}", [
                'nombre' => 'C1',
                'afi_level_id' => $level->id,
                'fecha_inicio' => '2026-02-01',
                'activa' => true,
                'profesor_id' => $profesor->id,
                'seccion' => 'B',
            ])
            ->assertRedirect(route('gestor.cohortes.index'));

        $this->assertDatabaseHas('cohortes', [
            'id' => $cohorte->id,
            'profesor_id' => $profesor->id,
            'seccion' => 'B',
        ]);
    }

    public function test_show_displays_profesor_name(): void
    {
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'Profe', 'apellidos' => 'Lider', 'email' => 'p@x.com']);
        $cohorte = Cohorte::create([
            'nombre' => 'C1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
            'profesor_id' => $profesor->id,
            'seccion' => 'A',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/cohortes/{$cohorte->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Cohortes/Show')
                ->where('cohorte.seccion', 'A')
                ->where('cohorte.profesor.nombres', 'Profe')
                ->etc()
        );
    }

    public function test_index_loads_profesor_relationship(): void
    {
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'P1', 'email' => 'p1@x.com']);
        Cohorte::create([
            'nombre' => 'C1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
            'profesor_id' => $profesor->id,
            'seccion' => 'A',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/cohortes');

        $response->assertInertia(
            fn ($page) => $page
                ->where('cohortes.data.0.seccion', 'A')
                ->where('cohortes.data.0.profesor.nombres', 'P1')
                ->etc()
        );
    }
}
