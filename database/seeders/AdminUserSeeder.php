<?php

namespace Database\Seeders;

use App\Models\Persona;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create the profile in the central table 'personas'.
        // The ecclesiastical cargo is INTENTIONALLY decoupled from the system role:
        // cargos live in `cargos_mentores` (free-form church taxonomy), roles live in
        // Spatie's `roles` table (canonical identifiers). The admin persona therefore
        // starts with `cargo = null` and the system role is assigned separately below.
        $persona = Persona::firstOrCreate(
            ['email' => 'admin@bpb.com'],
            [
                'nombres' => 'Administrador',
                'apellidos' => 'Sistema',
                'telefono' => '+58 412 1234567',
                'profesion' => 'Sistemas',
                'bautismo_agua' => true,
                'fecha_bautismo_agua' => '2020-01-01',
                'bautismo_espiritu' => true,
                'se_congrega' => true,
                'dates_milestone' => true,
            ]
        );

        // 2. Create the user credentials and link it to the persona.
        // The root admin is the only user that bypasses ForcePasswordChange
        // (the migration default `debe_cambiar_password = true` is excluded
        // for admin@bpb.com), has activo always true, and holds superadmin
        // for Gate::before universal bypass.
        $user = User::firstOrCreate(
            ['email' => 'admin@bpb.com'],
            [
                'name' => 'Administrador BPB',
                'password' => Hash::make('password'),
                'persona_id' => $persona->id,
                'activo' => true,
                'debe_cambiar_password' => false,
            ]
        );

        // 3. Assign the superadmin system role
        $user->assignRole('superadmin');
    }
}
