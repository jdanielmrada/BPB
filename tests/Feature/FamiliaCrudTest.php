<?php

namespace Tests\Feature;

use App\Models\Familia;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FamiliaCrudTest extends TestCase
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
     * Create an admin user (already has the full familia permission set).
     */
    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_familias_with_nombre_and_member_count()
    {
        Familia::create(['nombre' => 'Familia López']);
        Familia::create(['nombre' => 'Familia Gómez']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/familias');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Familias/Index')
                ->has('familias.data', 2)
                ->where('familias.data.0.nombre', 'Familia Gómez') // alphabetical asc
                ->where('familias.data.0.personas_count', 0)
                ->etc()
        );
    }

    public function test_index_returns_personas_count_using_withcount()
    {
        $familia = Familia::create(['nombre' => 'Familia López']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $personaB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Bpe', 'email' => 'b@b.com']);
        $familia->personas()->attach($personaA->id, ['rol' => 'padre']);
        $familia->personas()->attach($personaB->id, ['rol' => 'madre']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/familias');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->where('familias.data.0.personas_count', 2)
                ->etc()
        );
    }

    public function test_index_search_filters_by_nombre()
    {
        Familia::create(['nombre' => 'Familia López']);
        Familia::create(['nombre' => 'Familia Gómez']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/familias?search=Lóp');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('familias.data', 1)
                ->where('familias.data.0.nombre', 'Familia López')
                ->etc()
        );
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_familia_with_members_and_roles()
    {
        $personaA = $this->makePersona(['nombres' => 'Padre', 'apellidos' => 'Fam']);
        $personaB = $this->makePersona(['nombres' => 'Hijo', 'apellidos' => 'Fam', 'email' => 'hijo@fam.com']);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/familias', [
                'nombre' => 'Familia López',
                'miembros' => [
                    ['persona_id' => $personaA->id, 'rol' => 'padre'],
                    ['persona_id' => $personaB->id, 'rol' => 'hijo'],
                ],
            ]);

        $response->assertRedirect(route('gestor.familias.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('familias', ['nombre' => 'Familia López']);

        $familia = Familia::where('nombre', 'Familia López')->firstOrFail();
        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaA->id,
            'rol' => 'padre',
        ]);
        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaB->id,
            'rol' => 'hijo',
        ]);
    }

    public function test_store_creates_familia_without_members()
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/familias', [
                'nombre' => 'Familia Gómez',
                'miembros' => [],
            ]);

        $response->assertRedirect(route('gestor.familias.index'));
        $this->assertDatabaseHas('familias', ['nombre' => 'Familia Gómez']);
        $this->assertDatabaseCount('familia_persona', 0);
    }

    public function test_store_rejects_invalid_rol()
    {
        $persona = $this->makePersona();

        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/familias/create')
            ->post('/gestor/familias', [
                'nombre' => 'Familia Test',
                'miembros' => [
                    ['persona_id' => $persona->id, 'rol' => 'tio'], // invalid value
                ],
            ]);

        $response->assertRedirect('/gestor/familias/create');
        $response->assertSessionHasErrors('miembros.0.rol');
        $this->assertDatabaseMissing('familias', ['nombre' => 'Familia Test']);
    }

    public function test_store_requires_nombre()
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/familias/create')
            ->post('/gestor/familias', [
                'nombre' => '',
            ]);

        $response->assertRedirect('/gestor/familias/create');
        $response->assertSessionHasErrors('nombre');
    }

    public function test_store_persists_direccion_telefono_notas()
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/familias', [
                'nombre' => 'Familia Rodríguez',
                'direccion' => 'Calle Mayor 45, Sector Centro',
                'telefono' => '809-555-9876',
                'notas' => 'Familia pastoral con 3 hijos.',
                'miembros' => [],
            ]);

        $response->assertRedirect(route('gestor.familias.index'));
        $this->assertDatabaseHas('familias', [
            'nombre' => 'Familia Rodríguez',
            'direccion' => 'Calle Mayor 45, Sector Centro',
            'telefono' => '809-555-9876',
            'notas' => 'Familia pastoral con 3 hijos.',
        ]);
    }

    public function test_store_accepts_null_for_optional_fields()
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/familias', [
                'nombre' => 'Sin Datos Extra',
                // direccion, telefono, notas omitted
            ]);

        $response->assertRedirect(route('gestor.familias.index'));
        $this->assertDatabaseHas('familias', [
            'nombre' => 'Sin Datos Extra',
            'direccion' => null,
            'telefono' => null,
            'notas' => null,
        ]);
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_familia_with_eager_loaded_personas_and_pivot_rol()
    {
        $familia = Familia::create(['nombre' => 'Familia López']);
        $personaA = $this->makePersona(['nombres' => 'Padre', 'apellidos' => 'Fam']);
        $personaB = $this->makePersona(['nombres' => 'Hijo', 'apellidos' => 'Fam', 'email' => 'hijo@fam.com']);
        $familia->personas()->attach($personaA->id, ['rol' => 'padre']);
        $familia->personas()->attach($personaB->id, ['rol' => 'hijo']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/familias/{$familia->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Familias/Show')
                ->where('familia.nombre', 'Familia López')
                ->has('familia.personas', 2)
                ->where('familia.personas.0.pivot.rol', 'padre')
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_nombre_and_syncs_new_members_keeping_others()
    {
        $familia = Familia::create(['nombre' => 'Familia López']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $personaB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Bpe', 'email' => 'b@b.com']);
        $familia->personas()->attach($personaA->id, ['rol' => 'padre']);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/familias/{$familia->id}", [
                'nombre' => 'Familia López García',
                'miembros' => [
                    ['persona_id' => $personaA->id, 'rol' => 'padre'],
                    ['persona_id' => $personaB->id, 'rol' => 'madre'],
                ],
            ]);

        $response->assertRedirect(route('gestor.familias.index'));
        $this->assertDatabaseHas('familias', [
            'id' => $familia->id,
            'nombre' => 'Familia López García',
        ]);
        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaA->id,
            'rol' => 'padre',
        ]);
        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaB->id,
            'rol' => 'madre',
        ]);
    }

    public function test_update_removes_members_not_in_payload()
    {
        $familia = Familia::create(['nombre' => 'Familia Test']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $personaB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Bpe', 'email' => 'b@b.com']);
        $familia->personas()->attach($personaA->id, ['rol' => 'padre']);
        $familia->personas()->attach($personaB->id, ['rol' => 'hijo']);

        $this->actingAs($this->adminUser())
            ->put("/gestor/familias/{$familia->id}", [
                'nombre' => 'Familia Test',
                'miembros' => [
                    ['persona_id' => $personaB->id, 'rol' => 'hijo'],
                ],
            ])
            ->assertRedirect(route('gestor.familias.index'));

        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaB->id,
        ]);
        $this->assertDatabaseMissing('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaA->id,
        ]);
    }

    public function test_update_changes_member_rol()
    {
        $familia = Familia::create(['nombre' => 'Familia Test']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $familia->personas()->attach($personaA->id, ['rol' => 'hijo']);

        $this->actingAs($this->adminUser())
            ->put("/gestor/familias/{$familia->id}", [
                'nombre' => 'Familia Test',
                'miembros' => [
                    ['persona_id' => $personaA->id, 'rol' => 'tutor'],
                ],
            ])
            ->assertRedirect(route('gestor.familias.index'));

        $this->assertDatabaseHas('familia_persona', [
            'familia_id' => $familia->id,
            'persona_id' => $personaA->id,
            'rol' => 'tutor',
        ]);
    }

    public function test_update_persists_direccion_telefono_notas()
    {
        $familia = Familia::create(['nombre' => 'Familia Test']);

        $this->actingAs($this->adminUser())
            ->put("/gestor/familias/{$familia->id}", [
                'nombre' => 'Familia Actualizada',
                'direccion' => 'Av. Libertad 789, Sector Norte',
                'telefono' => '829-111-2222',
                'notas' => 'Actualizado en revisión anual.',
            ])
            ->assertRedirect(route('gestor.familias.index'));

        $this->assertDatabaseHas('familias', [
            'id' => $familia->id,
            'nombre' => 'Familia Actualizada',
            'direccion' => 'Av. Libertad 789, Sector Norte',
            'telefono' => '829-111-2222',
            'notas' => 'Actualizado en revisión anual.',
        ]);
    }

    public function test_update_clears_optional_fields_when_submitted_as_null()
    {
        $familia = Familia::create([
            'nombre' => 'Con Datos',
            'direccion' => 'Calle Vieja',
            'telefono' => '809-000-0000',
            'notas' => 'Notas anteriores',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/familias/{$familia->id}", [
                'nombre' => 'Sin Datos',
                'direccion' => '',
                'telefono' => '',
                'notas' => '',
            ])
            ->assertRedirect(route('gestor.familias.index'));

        $this->assertDatabaseHas('familias', [
            'id' => $familia->id,
            'nombre' => 'Sin Datos',
            'direccion' => null,
            'telefono' => null,
            'notas' => null,
        ]);
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_deletes_familia_detaches_pivot_preserves_personas()
    {
        $familia = Familia::create(['nombre' => 'Familia López']);
        $personaA = $this->makePersona(['nombres' => 'A', 'apellidos' => 'Ape']);
        $personaB = $this->makePersona(['nombres' => 'B', 'apellidos' => 'Bpe', 'email' => 'b@b.com']);
        $familia->personas()->attach($personaA->id, ['rol' => 'padre']);
        $familia->personas()->attach($personaB->id, ['rol' => 'hijo']);

        // superadmin bypasses every gate via Gate::before, so we test the controller's
        // destroy behavior (cascade + persona preservation) without depending on
        // whether the seeder grants `eliminar_familias` to admin.
        $superadmin = User::factory()->create();
        $superadmin->assignRole('superadmin');

        $this->actingAs($superadmin)
            ->delete("/gestor/familias/{$familia->id}")
            ->assertRedirect(route('gestor.familias.index'));

        $this->assertDatabaseMissing('familias', ['id' => $familia->id]);
        $this->assertDatabaseMissing('familia_persona', ['familia_id' => $familia->id]);
        $this->assertDatabaseHas('personas', ['id' => $personaA->id]);
        $this->assertDatabaseHas('personas', ['id' => $personaB->id]);
    }
}
