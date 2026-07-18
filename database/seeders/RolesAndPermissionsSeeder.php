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

        // Create permissions (19 existing + 5 new = 24 total).
        // The 5 new ones expose granular system-administration capabilities.
        $permissions = [
            // Personas (4)
            'ver_personas', 'crear_personas', 'editar_personas', 'eliminar_personas',
            // Familias (4)
            'ver_familias', 'crear_familias', 'editar_familias', 'eliminar_familias',
            // Ministerios (4)
            'ver_ministerios', 'crear_ministerios', 'editar_ministerios', 'eliminar_ministerios',
            // AFI (3)
            'ver_afi', 'inscribir_estudiante', 'evaluar_proyecto',
            // Eventos (4)
            'ver_eventos', 'crear_eventos', 'editar_eventos', 'eliminar_eventos',
            // System administration (5) — new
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
            'ver_ministerios',
            'ver_afi', 'inscribir_estudiante', 'evaluar_proyecto',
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
