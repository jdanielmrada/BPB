<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RouteAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    /**
     * Create a Persona for route model binding.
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
     * Create a user with a specific role and assign that role to the user.
     */
    private function userAs(string $roleName): User
    {
        $user = User::factory()->create();
        $user->assignRole($roleName);
        return $user;
    }

    // =========================================================
    //  Personas CRUD — ver_personas
    // =========================================================

    public function test_pastor_can_view_personas_index()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->get('/gestor/personas')
            ->assertOk();
    }

    public function test_pastor_can_view_personas_show()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Pastor'))
            ->get("/gestor/personas/{$persona->id}")
            ->assertOk();
    }

    public function test_estudiante_cannot_view_personas_index()
    {
        $this->actingAs($this->userAs('Estudiante'))
            ->get('/gestor/personas')
            ->assertForbidden();
    }

    public function test_estudiante_cannot_view_personas_show()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Estudiante'))
            ->get("/gestor/personas/{$persona->id}")
            ->assertForbidden();
    }

    public function test_guest_is_redirected_to_login_when_accessing_personas_index()
    {
        $this->get('/gestor/personas')
            ->assertRedirect('/gestor/login');
    }

    // =========================================================
    //  Personas CRUD — crear_personas
    // =========================================================

    public function test_pastor_can_view_personas_create_form()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->get('/gestor/personas/create')
            ->assertOk();
    }

    public function test_estudiante_cannot_view_personas_create_form()
    {
        $this->actingAs($this->userAs('Estudiante'))
            ->get('/gestor/personas/create')
            ->assertForbidden();
    }

    // =========================================================
    //  Personas CRUD — editar_personas
    // =========================================================

    public function test_pastor_can_view_personas_edit_form()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Pastor'))
            ->get("/gestor/personas/{$persona->id}/edit")
            ->assertOk();
    }

    public function test_lider_cannot_view_personas_edit_form()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Líder'))
            ->get("/gestor/personas/{$persona->id}/edit")
            ->assertForbidden();
    }

    // =========================================================
    //  Personas CRUD — eliminar_personas
    // =========================================================

    public function test_lider_cannot_delete_persona()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Líder'))
            ->delete("/gestor/personas/{$persona->id}")
            ->assertForbidden();
    }

    // =========================================================
    //  Cargo eclesiástico — gestionar_cargos
    // =========================================================

    public function test_pastor_with_gestionar_cargos_can_update_cargo()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Pastor'))
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder'])
            ->assertRedirect();
    }

    public function test_lider_without_gestionar_cargos_cannot_update_cargo()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Líder'))
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder'])
            ->assertForbidden();
    }

    public function test_estudiante_cannot_update_cargo()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Estudiante'))
            ->put("/gestor/personas/{$persona->id}/cargo", ['cargo' => 'Líder'])
            ->assertForbidden();
    }

    // =========================================================
    //  Usuario store / update — gestionar_usuarios
    // =========================================================

    public function test_pastor_without_gestionar_usuarios_cannot_store_usuario()
    {
        $persona = $this->makePersona();
        $this->actingAs($this->userAs('Pastor'))
            ->post("/gestor/personas/{$persona->id}/usuario", [
                'email' => 'newuser@example.com',
            ])
            ->assertForbidden();
    }

    // =========================================================
    //  Toggle access — alternar_acceso
    // =========================================================

    public function test_pastor_without_alternar_acceso_cannot_toggle_usuario()
    {
        $persona = $this->makePersona();
        $user = User::factory()->create([
            'persona_id' => $persona->id,
            'activo' => true,
        ]);

        $this->actingAs($this->userAs('Pastor'))
            ->patch("/gestor/personas/{$persona->id}/usuario/toggle")
            ->assertForbidden();
    }

    // =========================================================
    //  Roles CRUD — gestionar_roles
    // =========================================================

    public function test_user_without_gestionar_roles_cannot_access_roles_index()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->get('/gestor/roles')
            ->assertForbidden();
    }

    public function test_user_without_gestionar_roles_cannot_access_roles_create()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->get('/gestor/roles/create')
            ->assertForbidden();
    }

    public function test_user_without_gestionar_roles_cannot_store_role()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->post('/gestor/roles', ['name' => 'Coordinador'])
            ->assertForbidden();
    }

    public function test_user_without_gestionar_roles_cannot_destroy_role()
    {
        $rolCoordinador = Role::create(['name' => 'Coordinador']);
        $this->actingAs($this->userAs('Pastor'))
            ->delete("/gestor/roles/{$rolCoordinador->id}")
            ->assertForbidden();
    }

    // =========================================================
    //  Dashboard — ver_dashboard
    // =========================================================

    public function test_pastor_with_ver_dashboard_can_access_dashboard()
    {
        $this->actingAs($this->userAs('Pastor'))
            ->get('/gestor/dashboard')
            ->assertOk();
    }

    public function test_estudiante_without_ver_dashboard_is_forbidden_from_dashboard()
    {
        $this->actingAs($this->userAs('Estudiante'))
            ->get('/gestor/dashboard')
            ->assertForbidden();
    }

    public function test_guest_is_redirected_to_login_from_dashboard()
    {
        $this->get('/gestor/dashboard')
            ->assertRedirect('/gestor/login');
    }

    // =========================================================
    //  Auth routes — must NOT require permissions
    // =========================================================

    public function test_login_route_is_accessible_without_permissions()
    {
        $this->get('/gestor/login')
            ->assertOk();
    }

    public function test_password_change_route_is_accessible_to_authenticated_user_without_explicit_perm()
    {
        // The Estudiante role does NOT have a permission explicitly tied to the password
        // change form. The route must remain reachable for any authenticated user
        // (otherwise they could get locked out). The controller may redirect (302)
        // if debe_cambiar_password is already false — what matters is no 403.
        $this->actingAs($this->userAs('Estudiante'))
            ->get('/gestor/cambiar-contrasena')
            ->assertStatus(302); // either 200 (form) or 302 (redirect to dashboard)
    }

    // =========================================================
    //  Super Admin universal access via Gate::before
    // =========================================================

    public function test_super_admin_can_access_all_gestor_routes()
    {
        $superAdmin = $this->userAs('Super Admin');
        $persona = $this->makePersona();
        $rol = Role::create(['name' => 'Coordinador']);

        $this->actingAs($superAdmin)
            ->get('/gestor/dashboard')
            ->assertOk();

        $this->actingAs($superAdmin)
            ->get('/gestor/personas')
            ->assertOk();

        $this->actingAs($superAdmin)
            ->get('/gestor/roles')
            ->assertOk();

        $this->actingAs($superAdmin)
            ->get("/gestor/personas/{$persona->id}/edit")
            ->assertOk();
    }
}
