<?php

namespace Tests\Feature;

use App\Models\AfiLevel;
use App\Models\Modulo;
use App\Models\Proyecto;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModuloCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        \Spatie\Permission\Models\Permission::firstOrCreate(['name' => 'gestionar_niveles']);
        \Spatie\Permission\Models\Permission::firstOrCreate(['name' => 'gestionar_modulos']);
    }

    private function adminModulos(): User
    {
        $user = User::factory()->create();
        $user->givePermissionTo('gestionar_modulos');
        return $user;
    }

    private function makeLevel(): AfiLevel
    {
        return AfiLevel::create([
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
        ]);
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_lists_modulos_grouped_by_level(): void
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
        Modulo::create(['nombre' => 'Mod A1', 'afi_level_id' => $levelA->id]);
        Modulo::create(['nombre' => 'Mod A2', 'afi_level_id' => $levelA->id]);
        Modulo::create(['nombre' => 'Mod B1', 'afi_level_id' => $levelB->id]);

        $response = $this->actingAs($this->adminModulos())
            ->get('/gestor/modulos');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Modulos/Index')
                ->has('modulos.data', 3)
                ->etc()
        );
    }

    public function test_index_403_without_gestionar_modulos(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get('/gestor/modulos')->assertForbidden();
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_modulo_with_level(): void
    {
        $level = $this->makeLevel();

        $response = $this->actingAs($this->adminModulos())
            ->post('/gestor/modulos', [
                'nombre' => 'Sanidad Interior',
                'descripcion' => 'Crecimiento interior',
                'afi_level_id' => $level->id,
            ]);

        $response->assertRedirect(route('gestor.modulos.index'));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('modulos', [
            'nombre' => 'Sanidad Interior',
            'afi_level_id' => $level->id,
        ]);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->adminModulos())
            ->from('/gestor/modulos/create')
            ->post('/gestor/modulos', []);

        $response->assertSessionHasErrors(['nombre', 'afi_level_id']);
    }

    public function test_store_rejects_invalid_level_id(): void
    {
        $response = $this->actingAs($this->adminModulos())
            ->from('/gestor/modulos/create')
            ->post('/gestor/modulos', [
                'nombre' => 'X',
                'afi_level_id' => 99999,
            ]);

        $response->assertSessionHasErrors('afi_level_id');
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_modulo_fields(): void
    {
        $level = $this->makeLevel();
        $modulo = Modulo::create(['nombre' => 'Old', 'afi_level_id' => $level->id]);

        $response = $this->actingAs($this->adminModulos())
            ->put("/gestor/modulos/{$modulo->id}", [
                'nombre' => 'New Name',
                'descripcion' => 'New desc',
                'afi_level_id' => $level->id,
            ]);

        $response->assertRedirect(route('gestor.modulos.index'));
        $this->assertDatabaseHas('modulos', [
            'id' => $modulo->id,
            'nombre' => 'New Name',
            'descripcion' => 'New desc',
        ]);
    }

    public function test_update_can_reassign_module_to_different_level(): void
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
        $modulo = Modulo::create(['nombre' => 'M', 'afi_level_id' => $levelA->id]);

        $this->actingAs($this->adminModulos())
            ->put("/gestor/modulos/{$modulo->id}", [
                'nombre' => 'M',
                'afi_level_id' => $levelB->id,
            ])
            ->assertRedirect(route('gestor.modulos.index'));

        $this->assertDatabaseHas('modulos', [
            'id' => $modulo->id,
            'afi_level_id' => $levelB->id,
        ]);
    }

    // =========================================================
    //  Destroy — delete guard
    // =========================================================

    public function test_destroy_deletes_modulo_with_no_proyectos(): void
    {
        $level = $this->makeLevel();
        $modulo = Modulo::create(['nombre' => 'M', 'afi_level_id' => $level->id]);

        $this->actingAs($this->adminModulos())
            ->delete("/gestor/modulos/{$modulo->id}")
            ->assertRedirect(route('gestor.modulos.index'));

        $this->assertDatabaseMissing('modulos', ['id' => $modulo->id]);
    }

    public function test_destroy_blocks_when_modulo_has_proyectos(): void
    {
        $level = $this->makeLevel();
        $modulo = Modulo::create(['nombre' => 'M', 'afi_level_id' => $level->id]);
        Proyecto::create([
            'modulo_id' => $modulo->id,
            'estado' => 'pendiente',
            'retroalimentacion' => 'r',
        ]);

        $response = $this->actingAs($this->adminModulos())
            ->from(route('gestor.modulos.index'))
            ->delete("/gestor/modulos/{$modulo->id}");

        $response->assertRedirect(route('gestor.modulos.index'));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('modulos', ['id' => $modulo->id]);
    }
}
