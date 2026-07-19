<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NavigationPermissionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function userAs(string $roleName): User
    {
        $user = User::factory()->create();
        $user->assignRole($roleName);
        return $user;
    }

    public function test_admin_can_view_niveles_index(): void
    {
        $this->actingAs($this->userAs('admin'))
            ->get('/gestor/niveles')
            ->assertOk();
    }

    public function test_admin_can_view_modulos_index(): void
    {
        $this->actingAs($this->userAs('admin'))
            ->get('/gestor/modulos')
            ->assertOk();
    }

    public function test_profesor_cannot_view_niveles_index(): void
    {
        // The profesor role only has ver_afi — not gestionar_niveles.
        $this->actingAs($this->userAs('profesor'))
            ->get('/gestor/niveles')
            ->assertForbidden();
    }

    public function test_profesor_cannot_view_modulos_index(): void
    {
        $this->actingAs($this->userAs('profesor'))
            ->get('/gestor/modulos')
            ->assertForbidden();
    }

    public function test_estudiante_cannot_view_niveles_or_modulos(): void
    {
        $this->actingAs($this->userAs('estudiante'))
            ->get('/gestor/niveles')
            ->assertForbidden();
        $this->actingAs($this->userAs('estudiante'))
            ->get('/gestor/modulos')
            ->assertForbidden();
    }

    public function test_superadmin_bypasses_niveles_modulos_via_gate_before(): void
    {
        $superadmin = $this->userAs('superadmin');
        $this->actingAs($superadmin)
            ->get('/gestor/niveles')
            ->assertOk();
        $this->actingAs($superadmin)
            ->get('/gestor/modulos')
            ->assertOk();
    }

    public function test_admin_has_gestionar_niveles_and_gestionar_modulos(): void
    {
        $admin = $this->userAs('admin');
        $this->assertTrue($admin->can('gestionar_niveles'));
        $this->assertTrue($admin->can('gestionar_modulos'));
    }

    public function test_profesor_lacks_gestionar_niveles_and_gestionar_modulos(): void
    {
        $profesor = $this->userAs('profesor');
        $this->assertFalse($profesor->can('gestionar_niveles'));
        $this->assertFalse($profesor->can('gestionar_modulos'));
    }

    public function test_estudiante_lacks_gestionar_niveles_and_gestionar_modulos(): void
    {
        $estudiante = $this->userAs('estudiante');
        $this->assertFalse($estudiante->can('gestionar_niveles'));
        $this->assertFalse($estudiante->can('gestionar_modulos'));
    }

    public function test_persona_search_endpoint_is_auth_only(): void
    {
        // Unauthenticated → 401 (per spec)
        $this->getJson('/gestor/personas/search?q=Juan')
            ->assertStatus(401);

        // Any authenticated user (even estudiante, who has no specific search perm) can access
        $this->actingAs($this->userAs('estudiante'))
            ->getJson('/gestor/personas/search?q=')
            ->assertOk();
    }

    // =========================================================
    //  Cursos AFI (modulo-cursos-afi) — gestionar_cursos gate
    // =========================================================

    public function test_admin_can_view_cursos_index(): void
    {
        $this->actingAs($this->userAs('admin'))
            ->get('/gestor/cursos')
            ->assertOk();
    }

    public function test_profesor_cannot_view_cursos_index(): void
    {
        $this->actingAs($this->userAs('profesor'))
            ->get('/gestor/cursos')
            ->assertForbidden();
    }

    public function test_estudiante_cannot_view_cursos_index(): void
    {
        $this->actingAs($this->userAs('estudiante'))
            ->get('/gestor/cursos')
            ->assertForbidden();
    }

    public function test_superadmin_bypasses_cursos_via_gate_before(): void
    {
        $superadmin = $this->userAs('superadmin');
        $this->actingAs($superadmin)
            ->get('/gestor/cursos')
            ->assertOk();
    }

    public function test_admin_has_gestionar_cursos(): void
    {
        $admin = $this->userAs('admin');
        $this->assertTrue($admin->can('gestionar_cursos'));
    }

    public function test_profesor_lacks_gestionar_cursos(): void
    {
        $profesor = $this->userAs('profesor');
        $this->assertFalse($profesor->can('gestionar_cursos'));
    }

    public function test_estudiante_lacks_gestionar_cursos(): void
    {
        $estudiante = $this->userAs('estudiante');
        $this->assertFalse($estudiante->can('gestionar_cursos'));
    }
}
