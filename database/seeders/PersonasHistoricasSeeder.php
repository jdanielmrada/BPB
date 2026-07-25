<?php

namespace Database\Seeders;

use App\Models\Persona;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PersonasHistoricasSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();
        $pastorManuel = Persona::where('email', 'mgarcia@bpb.com')->first();
        $pastorPatricia = Persona::where('email', 'prodriguez@bpb.com')->first();

        $personas = [
            ['nombres' => 'Alejandro', 'apellidos' => 'Villegas', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-03-15'],
            ['nombres' => 'Beatriz', 'apellidos' => 'Cordero', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-04-02'],
            ['nombres' => 'César', 'apellidos' => 'Montilla', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-04-18'],
            ['nombres' => 'Diana', 'apellidos' => 'Zambrano', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-05-10'],
            ['nombres' => 'Ernesto', 'apellidos' => 'Palacios', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-05-22'],
            ['nombres' => 'Fabiola', 'apellidos' => 'Uribe', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-06-03'],
            ['nombres' => 'Gustavo', 'apellidos' => 'Oliveira', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-06-14'],
            ['nombres' => 'Haydeé', 'apellidos' => 'Rangel', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-07-01'],
            ['nombres' => 'Ignacio', 'apellidos' => 'Tovar', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-07-19'],
            ['nombres' => 'Jimena', 'apellidos' => 'Bastidas', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-08-05'],
            ['nombres' => 'Kevin', 'apellidos' => 'Noriega', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-08-16'],
            ['nombres' => 'Lorena', 'apellidos' => 'Quiñones', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-09-02'],
            ['nombres' => 'Mauricio', 'apellidos' => 'Yépez', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-09-21'],
            ['nombres' => 'Nancy', 'apellidos' => 'Escalona', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-10-07'],
            ['nombres' => 'Orlando', 'apellidos' => 'Dávila', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-10-14'],
            ['nombres' => 'Paola', 'apellidos' => 'Alvarado', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-11-03'],
            ['nombres' => 'Ramiro', 'apellidos' => 'Sosa', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2025-11-11'],
            ['nombres' => 'Sandra', 'apellidos' => 'Mogollón', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2025-12-01'],
            ['nombres' => 'Tomás', 'apellidos' => 'Araque', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2025-12-15'],
            ['nombres' => 'Úrsula', 'apellidos' => 'Centeno', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2026-01-08'],
            ['nombres' => 'Vicente', 'apellidos' => 'Parada', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2026-01-20'],
            ['nombres' => 'Wendy', 'apellidos' => 'Linares', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2026-02-04'],
            ['nombres' => 'Xavier', 'apellidos' => 'Useche', 'cargo' => 'Servidor', 'pastor_id' => null, 'created' => '2026-02-14'],
            ['nombres' => 'Yolanda', 'apellidos' => 'Balza', 'cargo' => 'Estudiante', 'pastor_id' => null, 'created' => '2026-03-05'],
            ['nombres' => 'Zacarías', 'apellidos' => 'Graterol', 'cargo' => 'Líder', 'pastor_id' => null, 'created' => '2026-03-22'],
        ];

        // Assign alternating pastors
        foreach ($personas as $i => $p) {
            $pastor = $i % 2 === 0 ? $pastorManuel : $pastorPatricia;
            DB::table('personas')->insert([
                'nombres' => $p['nombres'],
                'apellidos' => $p['apellidos'],
                'email' => strtolower(mb_substr($p['nombres'], 0, 1) . str_replace(' ', '', $p['apellidos'])) . '@email.com',
                'telefono' => '+58 412 100' . str_pad($i + 50, 4, '0', STR_PAD_LEFT),
                'cargo' => $p['cargo'],
                'pastor_id' => $pastor?->id,
                'bautismo_agua' => $i % 3 !== 0,
                'bautismo_espiritu' => $i % 2 === 0,
                'se_congrega' => true,
                'created_at' => $p['created'],
                'updated_at' => $p['created'],
            ]);
        }

        $total = Persona::count();
        $this->command?->info("PersonasHistoricasSeeder: {$total} personas totales (25 nuevas con fechas 2025-2026).");
    }
}
