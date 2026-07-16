<?php

namespace Tests\Feature;

use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolesAndPermissionsSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_exactly_24_permissions()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertSame(
            24,
            Permission::count(),
            'RolesAndPermissionsSeeder MUST create exactly 24 permissions (19 existing + 5 new).'
        );
    }

    public function test_seeder_includes_all_five_new_admin_permissions()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $expectedNewPermissions = [
            'gestionar_roles',
            'gestionar_cargos',
            'gestionar_usuarios',
            'alternar_acceso',
            'ver_dashboard',
        ];

        foreach ($expectedNewPermissions as $permName) {
            $this->assertTrue(
                Permission::where('name', $permName)->exists(),
                "Permission '{$permName}' MUST exist after seeding."
            );
        }
    }

    public function test_seeder_assigns_permissions_to_pastor_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $pastor = Role::findByName('Pastor');
        $expected = [
            'ver_personas', 'crear_personas', 'editar_personas',
            'ver_familias', 'crear_familias', 'editar_familias',
            'ver_ministerios',
            'ver_afi', 'ver_eventos',
            'ver_dashboard', 'gestionar_cargos',
        ];

        foreach ($expected as $perm) {
            $this->assertTrue(
                $pastor->hasPermissionTo($perm),
                "Pastor MUST have permission '{$perm}'."
            );
        }

        // Pastor must NOT have permissions outside the spec.
        $this->assertFalse($pastor->hasPermissionTo('gestionar_roles'));
        $this->assertFalse($pastor->hasPermissionTo('gestionar_usuarios'));
        $this->assertFalse($pastor->hasPermissionTo('alternar_acceso'));
        $this->assertFalse($pastor->hasPermissionTo('eliminar_personas'));
    }

    public function test_seeder_assigns_permissions_to_lider_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $lider = Role::findByName('Líder');
        $expected = [
            'ver_personas', 'ver_familias', 'ver_afi', 'ver_eventos', 'ver_dashboard',
        ];

        foreach ($expected as $perm) {
            $this->assertTrue(
                $lider->hasPermissionTo($perm),
                "Líder MUST have permission '{$perm}'."
            );
        }
    }

    public function test_seeder_assigns_permissions_to_estudiante_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $estudiante = Role::findByName('Estudiante');
        $this->assertTrue($estudiante->hasPermissionTo('ver_afi'));
        $this->assertTrue($estudiante->hasPermissionTo('ver_eventos'));
        $this->assertFalse($estudiante->hasPermissionTo('ver_dashboard'));
    }

    public function test_super_admin_role_is_created_without_explicit_permission_assignment()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $superAdmin = Role::findByName('Super Admin');
        $this->assertNotNull($superAdmin);

        // Design decision: Super Admin gets NO explicit permission assignments;
        // Gate::before handles bypass at runtime. This keeps the seeder the
        // single source of truth and avoids the illusion that the role relies on them.
        $this->assertSame(
            0,
            $superAdmin->permissions()->count(),
            'Super Admin MUST NOT have explicit permission assignments (Gate::before handles bypass).'
        );
    }

    public function test_seeder_is_idempotent_when_run_twice()
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertSame(
            24,
            Permission::count(),
            'Re-running the seeder MUST be idempotent (no duplicate permissions).'
        );

        $pastor = Role::findByName('Pastor');
        $this->assertSame(
            11,
            $pastor->permissions()->count(),
            'Re-running the seeder MUST NOT duplicate role-permission assignments.'
        );
    }
}
