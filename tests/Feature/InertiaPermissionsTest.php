<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class InertiaPermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_authenticated_user_exposes_permissions_array_in_inertia_props()
    {
        $user = User::factory()->create();
        $user->assignRole('Pastor');

        $response = $this->actingAs($user)->get('/gestor/dashboard');
        $response->assertOk();

        $page = $response->inertiaPage();
        $permissions = $page['props']['auth']['user']['permissions'] ?? null;

        $this->assertIsArray($permissions);
        $this->assertContains('ver_personas', $permissions);
        $this->assertContains('gestionar_cargos', $permissions);
    }

    public function test_guest_does_not_have_user_object_with_permissions()
    {
        $response = $this->get('/gestor/login');
        $response->assertOk();

        $page = $response->inertiaPage();
        $this->assertArrayHasKey('user', $page['props']['auth']);
        $this->assertNull($page['props']['auth']['user']);
    }

    public function test_authenticated_user_without_roles_has_empty_permissions_array()
    {
        // Force the password change page to render by setting debe_cambiar_password=true.
        // This route requires only `auth`, no specific permission.
        $user = User::factory()->create([
            'debe_cambiar_password' => true,
        ]);

        $response = $this->actingAs($user)->get('/gestor/cambiar-contrasena');
        $response->assertOk();

        $page = $response->inertiaPage();
        $permissions = $page['props']['auth']['user']['permissions'] ?? null;

        $this->assertSame([], $permissions);
    }
}
