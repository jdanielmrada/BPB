<?php

namespace Tests\Feature;

use App\Models\CargosMentores;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UsuarioGestorControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function makePersona(string $email = 'target@example.com'): Persona
    {
        return Persona::create([
            'nombres' => 'Target',
            'apellidos' => 'User',
            'email' => $email,
            'bautismo_agua' => false,
            'bautismo_espiritu' => false,
            'se_congrega' => true,
            'dates_milestone' => false,
        ]);
    }

    private function makeUserWithGestionarCargos(): User
    {
        $user = User::factory()->create();
        // admin already has gestionar_cargos from the seeder.
        $user->assignRole('admin');
        return $user;
    }

    public function test_admin_with_gestionar_cargos_can_update_cargo_without_hardcoded_super_admin_check()
    {
        // admin has gestionar_cargos (per spec). The updateCargo method must succeed
        // because Gate::before is NOT the only path — non-superadmin users with
        // the explicit permission can also assign cargos.
        $persona = $this->makePersona();

        $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Pastor'])
            ->assertRedirect();

        $this->assertSame('Pastor', $persona->fresh()->cargo);
    }

    public function test_admin_cannot_update_cargo_of_admin_at_bpb_root_email()
    {
        // The admin@bpb.com email is the root user. The cargo protection must remain
        // even after removing the hardcoded hasRole('Super Admin') check.
        $persona = $this->makePersona('admin@bpb.com');

        $response = $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Pastor']);

        // Should redirect back with an error, NOT change the cargo.
        $response->assertRedirect();
        $this->assertNotSame('Pastor', $persona->fresh()->cargo);
    }

    public function test_super_admin_can_update_cargo_of_any_persona_via_gate_before()
    {
        // superadmin must be able to update cargo via Gate::before, even though
        // they have no explicit permission assignments.
        $persona = $this->makePersona();

        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('superadmin');

        $this->actingAs($superAdmin)
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Pastor'])
            ->assertRedirect();

        $this->assertSame('Pastor', $persona->fresh()->cargo);
    }

    public function test_admin_bpb_root_email_protection_blocks_cargo_change_for_root_user_linked_to_user()
    {
        // The persona is not admin@bpb.com directly, but their user account is.
        $persona = $this->makePersona('regular@example.com');
        User::factory()->create([
            'persona_id' => $persona->id,
            'email' => 'admin@bpb.com',
            'activo' => true,
        ]);

        $response = $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Pastor']);

        $response->assertRedirect();
        $this->assertNotSame('Pastor', $persona->fresh()->cargo);
    }

    // =========================================================
    //  Phase 3 — Cargo optional + dynamic validation
    // =========================================================

    public function test_update_cargo_with_null_value_succeeds(): void
    {
        // Seed a non-default cargo so we can confirm the null assignment persists.
        CargosMentores::create(['cargo' => 'Diácono']);

        $persona = $this->makePersona();
        $persona->update(['cargo' => 'Diácono']);
        $this->assertSame('Diácono', $persona->fresh()->cargo);

        $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => null])
            ->assertRedirect();

        $this->assertNull($persona->fresh()->cargo);
    }

    public function test_update_cargo_with_dynamic_cargos_mentores_value_succeeds(): void
    {
        // Add a NEW cargo to cargos_mentores that the controller knows nothing about
        // ahead of time — validation must use the table, not a hardcoded list.
        CargosMentores::create(['cargo' => 'Maestro']);

        $persona = $this->makePersona();

        $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Maestro'])
            ->assertRedirect();

        $this->assertSame('Maestro', $persona->fresh()->cargo);
    }

    public function test_update_cargo_rejects_value_not_in_cargos_mentores(): void
    {
        // The value is not in cargos_mentores — validation MUST reject it.
        $persona = $this->makePersona();

        $response = $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Inventado']);

        // Should redirect back with a validation error, not 200.
        $response->assertRedirect();
        $response->assertSessionHasErrors('cargo');
        $this->assertNotSame('Inventado', $persona->fresh()->cargo);
    }
}
