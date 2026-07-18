<?php

namespace Tests\Feature;

use App\Models\Ministerio;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MinisterioCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    /**
     * Create a Persona with sensible defaults.
     */
    private function makePersona(array $attrs = []): Persona
    {
        return Persona::create(array_merge([
            'nombres' => 'Juan',
            'apellidos' => 'Pérez',
            'email' => 'juan.perez@example.com',
            'bautismo_agua' => false,
            'bautismo_espiritu' => false,
            'se_congrega' => true,
            'dates_milestone' => false,
        ], $attrs));
    }

    /**
     * Create an admin user (has the full ministerio permission set).
     */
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

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_ministerios_with_lider_and_servidor_count()
    {
        $lider = $this->makePersona(['nombres' => 'Líder', 'apellidos' => 'Uno', 'email' => 'lider@uno.com']);
        Ministerio::create(['nombre' => 'Alabanza', 'lider_id' => $lider->id]);
        Ministerio::create(['nombre' => 'Intercesión']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/ministerios');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Ministerios/Index')
                ->has('ministerios.data', 2)
                ->where('ministerios.data.0.nombre', 'Alabanza') // alphabetical asc
                ->where('ministerios.data.0.servidores_count', 0)
                ->where('ministerios.data.0.lider.id', $lider->id)
                ->etc()
        );
    }

    public function test_index_search_filters_by_nombre()
    {
        Ministerio::create(['nombre' => 'Alabanza']);
        Ministerio::create(['nombre' => 'Intercesión']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/ministerios?search=Alab');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('ministerios.data', 1)
                ->where('ministerios.data.0.nombre', 'Alabanza')
                ->etc()
        );
    }

    public function test_index_counts_servidores_using_withcount()
    {
        $ministerio = Ministerio::create(['nombre' => 'Alabanza']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $personaB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Bpe', 'email' => 'b@b.com']);
        $ministerio->servidores()->attach($personaA->id, ['rol' => 'servidor']);
        $ministerio->servidores()->attach($personaB->id, ['rol' => 'coordinador']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/ministerios');

        $response->assertInertia(
            fn ($page) => $page
                ->where('ministerios.data.0.servidores_count', 2)
                ->etc()
        );
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_ministerio_with_lider_and_servidores_and_excludes_lider_from_pivot()
    {
        $lider = $this->makePersona(['nombres' => 'Líder', 'apellidos' => 'Ape', 'email' => 'lider@x.com']);
        $servidorA = $this->makePersona(['nombres' => 'ServidorA', 'apellidos' => 'Ape', 'email' => 'sa@x.com']);
        $servidorB = $this->makePersona(['nombres' => 'ServidorB', 'apellidos' => 'Ape', 'email' => 'sb@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/ministerios', [
                'nombre' => 'Alabanza',
                'descripcion' => 'Equipo de música',
                'lider_id' => $lider->id,
                'servidores' => [
                    // Note: include the lider as a servidor entry — the controller
                    // MUST filter the lider out before sync() to prevent duplicates.
                    ['persona_id' => $lider->id, 'rol' => 'servidor'],
                    ['persona_id' => $servidorA->id, 'rol' => 'servidor'],
                    ['persona_id' => $servidorB->id, 'rol' => 'coordinador'],
                ],
            ]);

        $response->assertRedirect(route('gestor.ministerios.index'));
        $response->assertSessionHas('success');

        $ministerio = Ministerio::where('nombre', 'Alabanza')->firstOrFail();
        $this->assertDatabaseHas('ministerios', [
            'id' => $ministerio->id,
            'nombre' => 'Alabanza',
            'descripcion' => 'Equipo de música',
            'lider_id' => $lider->id,
        ]);

        // Lider MUST NOT appear in the pivot.
        $this->assertDatabaseMissing('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $lider->id,
        ]);
        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidorA->id,
            'rol' => 'servidor',
        ]);
        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidorB->id,
            'rol' => 'coordinador',
        ]);
    }

    public function test_store_creates_ministerio_without_servidores()
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/ministerios', [
                'nombre' => 'Intercesión',
                'servidores' => [],
            ]);

        $response->assertRedirect(route('gestor.ministerios.index'));
        $this->assertDatabaseHas('ministerios', ['nombre' => 'Intercesión']);
        $this->assertDatabaseCount('ministerio_persona', 0);
    }

    public function test_store_rejects_invalid_rol()
    {
        $persona = $this->makePersona();

        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/ministerios/create')
            ->post('/gestor/ministerios', [
                'nombre' => 'Ministerio Test',
                'servidores' => [
                    ['persona_id' => $persona->id, 'rol' => 'jedi'], // invalid
                ],
            ]);

        $response->assertRedirect('/gestor/ministerios/create');
        $response->assertSessionHasErrors('servidores.0.rol');
        $this->assertDatabaseMissing('ministerios', ['nombre' => 'Ministerio Test']);
    }

    public function test_store_requires_nombre()
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/ministerios/create')
            ->post('/gestor/ministerios', [
                'nombre' => '',
            ]);

        $response->assertRedirect('/gestor/ministerios/create');
        $response->assertSessionHasErrors('nombre');
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_ministerio_with_lider_and_servidores()
    {
        $lider = $this->makePersona(['nombres' => 'Líder', 'apellidos' => 'Ape', 'email' => 'lider@x.com']);
        $servidor = $this->makePersona(['nombres' => 'Servidor', 'apellidos' => 'Ape', 'email' => 's@x.com']);
        $ministerio = Ministerio::create(['nombre' => 'Alabanza', 'lider_id' => $lider->id]);
        $ministerio->servidores()->attach($servidor->id, ['rol' => 'servidor']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/ministerios/{$ministerio->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Ministerios/Show')
                ->where('ministerio.nombre', 'Alabanza')
                ->where('ministerio.lider.id', $lider->id)
                ->has('ministerio.servidores', 1)
                ->where('ministerio.servidores.0.pivot.rol', 'servidor')
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_nombre_and_lider_and_syncs_servidores()
    {
        $liderA = $this->makePersona(['nombres' => 'LiderA', 'apellidos' => 'Ape', 'email' => 'la@x.com']);
        $liderB = $this->makePersona(['nombres' => 'LiderB', 'apellidos' => 'Ape', 'email' => 'lb@x.com']);
        $servidorA = $this->makePersona(['nombres' => 'ServA', 'apellidos' => 'Ape', 'email' => 'sa@x.com']);
        $servidorB = $this->makePersona(['nombres' => 'ServB', 'apellidos' => 'Ape', 'email' => 'sb@x.com']);
        $ministerio = Ministerio::create(['nombre' => 'Alabanza', 'lider_id' => $liderA->id]);
        $ministerio->servidores()->attach($servidorA->id, ['rol' => 'servidor']);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/ministerios/{$ministerio->id}", [
                'nombre' => 'Alabanza y Adoración',
                'lider_id' => $liderB->id,
                'servidores' => [
                    ['persona_id' => $servidorA->id, 'rol' => 'servidor'],
                    ['persona_id' => $servidorB->id, 'rol' => 'coordinador'],
                ],
            ]);

        $response->assertRedirect(route('gestor.ministerios.index'));
        $this->assertDatabaseHas('ministerios', [
            'id' => $ministerio->id,
            'nombre' => 'Alabanza y Adoración',
            'lider_id' => $liderB->id,
        ]);
        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidorA->id,
            'rol' => 'servidor',
        ]);
        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidorB->id,
            'rol' => 'coordinador',
        ]);
    }

    public function test_update_changes_servidor_rol()
    {
        $servidor = $this->makePersona(['nombres' => 'Serv', 'apellidos' => 'Ape', 'email' => 's@x.com']);
        $ministerio = Ministerio::create(['nombre' => 'Alabanza']);
        $ministerio->servidores()->attach($servidor->id, ['rol' => 'servidor']);

        $this->actingAs($this->adminUser())
            ->put("/gestor/ministerios/{$ministerio->id}", [
                'nombre' => 'Alabanza',
                'servidores' => [
                    ['persona_id' => $servidor->id, 'rol' => 'coordinador'],
                ],
            ])
            ->assertRedirect(route('gestor.ministerios.index'));

        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidor->id,
            'rol' => 'coordinador',
        ]);
    }

    public function test_update_excludes_lider_from_pivot()
    {
        $lider = $this->makePersona(['nombres' => 'Líder', 'apellidos' => 'Ape', 'email' => 'l@x.com']);
        $servidor = $this->makePersona(['nombres' => 'S', 'apellidos' => 'Ape', 'email' => 's@x.com']);
        $ministerio = Ministerio::create(['nombre' => 'Alabanza', 'lider_id' => $lider->id]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/ministerios/{$ministerio->id}", [
                'nombre' => 'Alabanza',
                'lider_id' => $lider->id,
                'servidores' => [
                    ['persona_id' => $lider->id, 'rol' => 'coordinador'],
                    ['persona_id' => $servidor->id, 'rol' => 'servidor'],
                ],
            ])
            ->assertRedirect(route('gestor.ministerios.index'));

        $this->assertDatabaseMissing('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $lider->id,
        ]);
        $this->assertDatabaseHas('ministerio_persona', [
            'ministerio_id' => $ministerio->id,
            'persona_id' => $servidor->id,
            'rol' => 'servidor',
        ]);
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_deletes_ministerio_detaches_pivot_preserves_personas()
    {
        $lider = $this->makePersona(['nombres' => 'L', 'apellidos' => 'Ape', 'email' => 'l@x.com']);
        $servidorA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape', 'email' => 'a@x.com']);
        $servidorB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Ape', 'email' => 'b@x.com']);
        $ministerio = Ministerio::create(['nombre' => 'Alabanza', 'lider_id' => $lider->id]);
        $ministerio->servidores()->attach($servidorA->id, ['rol' => 'servidor']);
        $ministerio->servidores()->attach($servidorB->id, ['rol' => 'coordinador']);

        $this->actingAs($this->superadminUser())
            ->delete("/gestor/ministerios/{$ministerio->id}")
            ->assertRedirect(route('gestor.ministerios.index'));

        $this->assertDatabaseMissing('ministerios', ['id' => $ministerio->id]);
        $this->assertDatabaseMissing('ministerio_persona', ['ministerio_id' => $ministerio->id]);
        $this->assertDatabaseHas('personas', ['id' => $lider->id]);
        $this->assertDatabaseHas('personas', ['id' => $servidorA->id]);
        $this->assertDatabaseHas('personas', ['id' => $servidorB->id]);
    }
}
