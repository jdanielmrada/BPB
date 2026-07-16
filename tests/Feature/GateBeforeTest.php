<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class GateBeforeTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_user_can_perform_any_ability()
    {
        Role::firstOrCreate(['name' => 'Super Admin']);

        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('Super Admin');

        // If Gate::before is registered for Super Admin, EVERY ability must be allowed
        // regardless of whether the user has the underlying permission.
        $this->assertTrue($superAdmin->can('ver_personas'));
        $this->assertTrue($superAdmin->can('gestionar_roles'));
        $this->assertTrue($superAdmin->can('gestionar_cargos'));
        $this->assertTrue($superAdmin->can('ver_dashboard'));
        $this->assertTrue($superAdmin->can('some-completely-fake-ability'));
    }

    public function test_pastor_user_cannot_perform_unauthorized_abilities()
    {
        Role::firstOrCreate(['name' => 'Pastor']);

        $pastor = User::factory()->create();
        $pastor->assignRole('Pastor');

        // Gate::before must return null for non-Super-Admin so route-level can: middleware runs.
        // Pastor does NOT have gestionar_roles — must be denied.
        $this->assertFalse($pastor->can('gestionar_roles'));
        $this->assertFalse($pastor->can('eliminar_personas'));
    }

    public function test_user_without_any_role_is_not_granted_super_admin_bypass()
    {
        // User with no roles must NOT be treated as Super Admin.
        $userWithNoRoles = User::factory()->create();

        $this->assertFalse($userWithNoRoles->can('ver_personas'));
        $this->assertFalse($userWithNoRoles->can('any-ability-at-all'));
    }
}
