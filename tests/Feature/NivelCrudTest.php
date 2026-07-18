<?php

namespace Tests\Feature;

use App\Models\AfiLevel;
use App\Models\Cohorte;
use App\Models\Modulo;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NivelCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        // Ensure the new AFI permissions exist for routing tests.
        // (Will be added to the seeder in Work Unit 5 — for now create them on the fly.)
        \Spatie\Permission\Models\Permission::firstOrCreate(['name' => 'gestionar_niveles']);
        \Spatie\Permission\Models\Permission::firstOrCreate(['name' => 'gestionar_modulos']);
    }

    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    private function userWith(string $permission): User
    {
        $user = User::factory()->create();
        $user->givePermissionTo($permission);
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

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_levels_ordered_by_order(): void
    {
        $this->makeLevel(['name_es' => 'First', 'order' => 1]);
        $this->makeLevel(['name_es' => 'Second', 'order' => 2]);
        $this->makeLevel(['name_es' => 'Third', 'order' => 3]);

        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->get('/gestor/niveles');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/Niveles/Index')
                ->has('niveles.data', 3)
                ->where('niveles.data.0.name_es', 'First')
                ->where('niveles.data.2.name_es', 'Third')
                ->etc()
        );
    }

    public function test_index_403_without_gestionar_niveles(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/gestor/niveles')->assertForbidden();
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_level_with_valid_data(): void
    {
        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->post('/gestor/niveles', [
                'name_es' => 'Nuevo Nivel',
                'name_en' => 'New Level',
                'slug' => 'nuevo-nivel',
                'order' => 99,
                'color_token' => 'green',
                'icon_name' => 'Anchor',
                'tagline_es' => 'tag',
                'tagline_en' => 'tag',
                'description_es' => 'desc',
                'description_en' => 'desc',
                'duration_weeks' => 8,
            ]);

        $response->assertRedirect(route('gestor.niveles.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('afi_levels', ['name_es' => 'Nuevo Nivel', 'order' => 99]);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->from('/gestor/niveles/create')
            ->post('/gestor/niveles', []);

        $response->assertRedirect('/gestor/niveles/create');
        $response->assertSessionHasErrors(['name_es', 'name_en', 'slug', 'order', 'color_token', 'icon_name']);
    }

    public function test_store_403_without_gestionar_niveles(): void
    {
        $user = User::factory()->create();
        $user->assignRole('admin'); // admin in current seeder does NOT have gestionar_niveles

        $response = $this->actingAs($user)
            ->from('/gestor/niveles/create')
            ->post('/gestor/niveles', [
                'name_es' => 'X',
                'name_en' => 'X',
                'slug' => 'x',
                'order' => 1,
                'color_token' => 'green',
                'icon_name' => 'A',
            ]);

        $response->assertForbidden();
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_level_fields(): void
    {
        $level = $this->makeLevel(['name_es' => 'Old']);

        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->put("/gestor/niveles/{$level->id}", [
                'name_es' => 'New Name',
                'name_en' => $level->name_en,
                'slug' => $level->slug,
                'order' => 5,
                'color_token' => 'yellow',
                'icon_name' => 'Flame',
                'tagline_es' => $level->tagline_es,
                'tagline_en' => $level->tagline_en,
                'description_es' => $level->description_es,
                'description_en' => $level->description_en,
                'duration_weeks' => $level->duration_weeks,
            ]);

        $response->assertRedirect(route('gestor.niveles.index'));
        $this->assertDatabaseHas('afi_levels', [
            'id' => $level->id,
            'name_es' => 'New Name',
            'order' => 5,
        ]);
    }

    // =========================================================
    //  Destroy — delete guard
    // =========================================================

    public function test_destroy_deletes_empty_level(): void
    {
        $level = $this->makeLevel();

        $this->actingAs($this->userWith('gestionar_niveles'))
            ->delete("/gestor/niveles/{$level->id}")
            ->assertRedirect(route('gestor.niveles.index'));

        $this->assertDatabaseMissing('afi_levels', ['id' => $level->id]);
    }

    public function test_destroy_blocks_when_level_has_cohortes(): void
    {
        $level = $this->makeLevel();
        Cohorte::create([
            'nombre' => 'C1',
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);

        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->from(route('gestor.niveles.index'))
            ->delete("/gestor/niveles/{$level->id}");

        $response->assertRedirect(route('gestor.niveles.index'));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('afi_levels', ['id' => $level->id]);
    }

    public function test_destroy_blocks_when_level_has_modulos(): void
    {
        $level = $this->makeLevel();
        Modulo::create([
            'nombre' => 'Modulo Test',
            'afi_level_id' => $level->id,
        ]);

        $response = $this->actingAs($this->userWith('gestionar_niveles'))
            ->from(route('gestor.niveles.index'))
            ->delete("/gestor/niveles/{$level->id}");

        $response->assertRedirect(route('gestor.niveles.index'));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('afi_levels', ['id' => $level->id]);
    }
}
