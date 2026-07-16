<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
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
        $pastor = Role::findByName('Pastor');
        // Pastor already has gestionar_cargos from the seeder.
        $user->assignRole('Pastor');
        return $user;
    }

    public function test_pastor_with_gestionar_cargos_can_update_cargo_without_hardcoded_super_admin_check()
    {
        // Pastor has gestionar_cargos (per spec). The updateCargo method must succeed
        // because Gate::before is NOT the only path — non-Super-Admin users with
        // the explicit permission can also assign cargos.
        $persona = $this->makePersona();

        $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder'])
            ->assertRedirect();

        $this->assertSame('Líder', $persona->fresh()->cargo);
    }

    public function test_pastor_cannot_update_cargo_of_admin_at_bpb_root_email()
    {
        // The admin@bpb.com email is the root user. The cargo protection must remain
        // even after removing the hardcoded hasRole('Super Admin') check.
        $persona = $this->makePersona('admin@bpb.com');

        $response = $this->actingAs($this->makeUserWithGestionarCargos())
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder']);

        // Should redirect back with an error, NOT change the cargo.
        $response->assertRedirect();
        $this->assertNotSame('Líder', $persona->fresh()->cargo);
    }

    public function test_super_admin_can_update_cargo_of_any_persona_via_gate_before()
    {
        // Super Admin must be able to update cargo via Gate::before, even though
        // they have no explicit permission assignments.
        $persona = $this->makePersona();

        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('Super Admin');

        $this->actingAs($superAdmin)
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder'])
            ->assertRedirect();

        $this->assertSame('Líder', $persona->fresh()->cargo);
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
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder']);

        $response->assertRedirect();
        $this->assertNotSame('Líder', $persona->fresh()->cargo);
    }
}
