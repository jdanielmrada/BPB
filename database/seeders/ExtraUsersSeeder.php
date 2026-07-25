<?php

namespace Database\Seeders;

use App\Models\Persona;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ExtraUsersSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['email' => 'rquintero@email.com', 'user_email' => 'rquintero@bpb.com'],
            ['email' => 'chidalgo@email.com', 'user_email' => 'chidalgo@bpb.com'],
            ['email' => 'jperez@gmail.com', 'user_email' => 'jperez@bpb.com'],
            ['email' => 'lmartinez@gmail.com', 'user_email' => 'lmartinez@bpb.com'],
            ['email' => 'cmendoza@email.com', 'user_email' => 'cmendoza@bpb.com'],
        ];

        foreach ($users as $u) {
            $p = Persona::where('email', $u['email'])->first();
            if ($p && !$p->user) {
                $user = User::create([
                    'name' => $p->nombre_completo,
                    'email' => $u['user_email'],
                    'password' => Hash::make('12345678'),
                    'persona_id' => $p->id,
                    'debe_cambiar_password' => true,
                    'activo' => true,
                ]);
                $user->assignRole('profesor');
            }
        }

        $this->command?->info('ExtraUsersSeeder: usuarios adicionales creados.');
    }
}
