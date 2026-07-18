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

        // Create permissions (24 existing + 2 AFI v2 = 26 total).
        // The 2 new AFI perms gate nivel/módulo management UI and routes.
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
            // Eventos (4)
            'ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos',
            // System administration (5)
            'gestionar_roles', 'gestionar_cargos', 'gestionar_usuarios', 'alternar_acceso', 'ver_dashboard',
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
            'ver_eventos',
            'ver_dashboard',
            'gestionar_cargos',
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
