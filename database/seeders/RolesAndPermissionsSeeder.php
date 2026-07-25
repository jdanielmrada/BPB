<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions (30 existing + 1 discipulado = 31 total).
        // gestionar_discipulado gates the /gestor/discipulado dashboard and the
        // "Discipulado" nav item in GestorLayout.
        $permissions = [
            // Personas (4)
            'ver_personas', 'crear_personas', 'editar_personas', 'eliminar_personas',
            // Familias (4)
            'ver_familias', 'crear_familias', 'editar_familias', 'eliminar_familias',
            // Ministerios (4)
            'ver_ministerios', 'crear_ministerios', 'editar_ministerios', 'eliminar_ministerios',
            // AFI (5) — ver_afi, inscribir_estudiante, evaluar_proyecto (pre-existing) + 2 new
            'ver_afi', 'inscribir_estudiante', 'evaluar_proyecto',
            'gestionar_niveles', 'gestionar_modulos',
            // Cursos (4) — gates nested CRUD for course editions and placeholder evento perms
            'gestionar_cursos',
            'curso_evento_ver',
            'curso_evento_crear',
            'curso_evento_gestionar',
            // Eventos (4)
            'ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos',
            // System administration (5)
            'gestionar_roles', 'gestionar_cargos', 'gestionar_usuarios', 'alternar_acceso', 'ver_dashboard',
            // Discipulado (1) — gates the /gestor/discipulado dashboard and history panel
            'gestionar_discipulado',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles. superadmin is created WITHOUT explicit permission assignments —
        // Gate::before in AppServiceProvider handles universal bypass, so attaching
        // permissions here would be misleading dead config.
        // Role names are now lowercase canonical identifiers decoupled from ecclesiastical
        // cargos (Pastor/Líder/etc.), which now live in the cargos_mentores table.
        Role::firstOrCreate(['name' => 'superadmin']);

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->syncPermissions([
            'ver_personas', 'crear_personas', 'editar_personas',
            'ver_familias', 'crear_familias', 'editar_familias',
            'ver_ministerios', 'crear_ministerios', 'editar_ministerios', 'eliminar_ministerios',
            'ver_afi', 'inscribir_estudiante', 'evaluar_proyecto',
            'gestionar_niveles', 'gestionar_modulos',
            'gestionar_cursos',
            'ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos',
            'ver_dashboard',
            'gestionar_cargos',
            'gestionar_discipulado',
        ]);

        $profesor = Role::firstOrCreate(['name' => 'profesor']);
        $profesor->syncPermissions([
            'ver_personas',
            'ver_familias',
            'ver_afi',
            'ver_eventos',
            'ver_dashboard',
        ]);

        $estudiante = Role::firstOrCreate(['name' => 'estudiante']);
        $estudiante->syncPermissions([
            'ver_afi',
            'ver_eventos',
        ]);
    }
}
