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

    public function test_seeder_creates_exactly_31_permissions()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertSame(
            31,
            Permission::count(),
            'RolesAndPermissionsSeeder MUST create exactly 31 permissions (30 existing + 1 new discipulado).'
        );
    }

    public function test_seeder_includes_gestionar_niveles_and_gestionar_modulos()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertTrue(Permission::where('name', 'gestionar_niveles')->exists());
        $this->assertTrue(Permission::where('name', 'gestionar_modulos')->exists());
    }

    public function test_seeder_includes_gestionar_cursos_and_evento_placeholders()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertTrue(Permission::where('name', 'gestionar_cursos')->exists());
        $this->assertTrue(Permission::where('name', 'curso_evento_ver')->exists());
        $this->assertTrue(Permission::where('name', 'curso_evento_crear')->exists());
        $this->assertTrue(Permission::where('name', 'curso_evento_gestionar')->exists());
    }

    public function test_admin_role_has_gestionar_niveles_and_gestionar_modulos()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $admin = Role::findByName('admin');
        $this->assertTrue($admin->hasPermissionTo('gestionar_niveles'));
        $this->assertTrue($admin->hasPermissionTo('gestionar_modulos'));
    }

    public function test_admin_role_has_gestionar_cursos()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $admin = Role::findByName('admin');
        $this->assertTrue($admin->hasPermissionTo('gestionar_cursos'));
    }

    public function test_profesor_does_not_have_gestionar_cursos()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $profesor = Role::findByName('profesor');
        $this->assertFalse($profesor->hasPermissionTo('gestionar_cursos'));
    }

    public function test_estudiante_does_not_have_gestionar_cursos()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $estudiante = Role::findByName('estudiante');
        $this->assertFalse($estudiante->hasPermissionTo('gestionar_cursos'));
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

    public function test_seeder_assigns_permissions_to_admin_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $pastor = Role::findByName('admin');
        $expected = [
            'ver_personas', 'crear_personas', 'editar_personas',
            'ver_familias', 'crear_familias', 'editar_familias',
            'ver_ministerios', 'crear_ministerios', 'editar_ministerios', 'eliminar_ministerios',
            'ver_afi', 'inscribir_estudiante', 'evaluar_proyecto',
            'gestionar_niveles', 'gestionar_modulos',
            'gestionar_cursos',
            'ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos',
            'ver_dashboard', 'gestionar_cargos',
            'gestionar_discipulado',
        ];

        foreach ($expected as $perm) {
            $this->assertTrue(
                $pastor->hasPermissionTo($perm),
                "admin MUST have permission '{$perm}'."
            );
        }

        // admin must NOT have permissions outside the spec.
        $this->assertFalse($pastor->hasPermissionTo('gestionar_roles'));
        $this->assertFalse($pastor->hasPermissionTo('gestionar_usuarios'));
        $this->assertFalse($pastor->hasPermissionTo('alternar_acceso'));
        $this->assertFalse($pastor->hasPermissionTo('eliminar_personas'));
    }

    public function test_admin_has_all_evento_permissions()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $admin = Role::findByName('admin');
        $this->assertTrue($admin->hasPermissionTo('ver_eventos'));
        $this->assertTrue($admin->hasPermissionTo('crear_eventos'));
        $this->assertTrue($admin->hasPermissionTo('editar_eventos'));
        $this->assertTrue($admin->hasPermissionTo('eliminar_eventos'));
    }

    public function test_profesor_does_not_have_eventos_crud()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $profesor = Role::findByName('profesor');
        $this->assertFalse($profesor->hasPermissionTo('crear_eventos'));
        $this->assertFalse($profesor->hasPermissionTo('editar_eventos'));
        $this->assertFalse($profesor->hasPermissionTo('eliminar_eventos'));
    }

    public function test_estudiante_does_not_have_eventos_crud()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $estudiante = Role::findByName('estudiante');
        $this->assertFalse($estudiante->hasPermissionTo('crear_eventos'));
        $this->assertFalse($estudiante->hasPermissionTo('editar_eventos'));
        $this->assertFalse($estudiante->hasPermissionTo('eliminar_eventos'));
    }

    public function test_seeder_assigns_permissions_to_profesor_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $lider = Role::findByName('profesor');
        $expected = [
            'ver_personas', 'ver_familias', 'ver_afi', 'ver_eventos', 'ver_dashboard',
        ];

        foreach ($expected as $perm) {
            $this->assertTrue(
                $lider->hasPermissionTo($perm),
                "profesor MUST have permission '{$perm}'."
            );
        }
    }

    public function test_seeder_assigns_permissions_to_estudiante_per_spec()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $estudiante = Role::findByName('estudiante');
        $this->assertTrue($estudiante->hasPermissionTo('ver_afi'));
        $this->assertTrue($estudiante->hasPermissionTo('ver_eventos'));
        $this->assertFalse($estudiante->hasPermissionTo('ver_dashboard'));
    }

    public function test_super_admin_role_is_created_without_explicit_permission_assignment()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $superAdmin = Role::findByName('superadmin');
        $this->assertNotNull($superAdmin);

        // Design decision: superadmin gets NO explicit permission assignments;
        // Gate::before handles bypass at runtime. This keeps the seeder the
        // single source of truth and avoids the illusion that the role relies on them.
        $this->assertSame(
            0,
            $superAdmin->permissions()->count(),
            'superadmin MUST NOT have explicit permission assignments (Gate::before handles bypass).'
        );
    }

    public function test_seeder_is_idempotent_when_run_twice()
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertSame(
            31,
            Permission::count(),
            'Re-running the seeder MUST be idempotent (no duplicate permissions).'
        );

        $pastor = Role::findByName('admin');
        $this->assertSame(
            23,
            $pastor->permissions()->count(),
            'Re-running the seeder MUST NOT duplicate role-permission assignments (admin has 23 perms after discipulado module).'
        );
    }

    public function test_seeder_includes_gestionar_discipulado_permission()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertTrue(
            Permission::where('name', 'gestionar_discipulado')->exists(),
            "Permission 'gestionar_discipulado' MUST exist after seeding."
        );
    }

    public function test_admin_has_gestionar_discipulado()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $admin = Role::findByName('admin');
        $this->assertTrue(
            $admin->hasPermissionTo('gestionar_discipulado'),
            "admin MUST have permission 'gestionar_discipulado'."
        );
    }

    public function test_profesor_does_not_have_gestionar_discipulado()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $profesor = Role::findByName('profesor');
        $this->assertFalse(
            $profesor->hasPermissionTo('gestionar_discipulado'),
            "profesor MUST NOT have permission 'gestionar_discipulado'."
        );
    }

    public function test_estudiante_does_not_have_gestionar_discipulado()
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $estudiante = Role::findByName('estudiante');
        $this->assertFalse(
            $estudiante->hasPermissionTo('gestionar_discipulado'),
            "estudiante MUST NOT have permission 'gestionar_discipulado'."
        );
    }
}
