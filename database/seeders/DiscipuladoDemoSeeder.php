<?php

namespace Database\Seeders;

use App\Models\DiscipuladoHistorial;
use App\Models\Persona;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DiscipuladoDemoSeeder extends Seeder
{
    public function run(): void
    {
        // Get existing pastors from DemoDataSeeder
        $pastorManuel = Persona::where('email', 'mgarcia@bpb.com')->first();
        $pastorPatricia = Persona::where('email', 'prodriguez@bpb.com')->first();

        if (!$pastorManuel || !$pastorPatricia) {
            $this->command?->warn('Pastores no encontrados — saltando DiscipuladoDemoSeeder.');
            return;
        }

        $now = Carbon::now();

        // ── Additional congregants with various mentor assignments ──

        $congregants = [
            // === Pastor Manuel's active disciples ===
            ['nombres' => 'Carlos', 'apellidos' => 'Mendoza', 'email' => 'cmendoza@email.com', 'telefono' => '+58 412 8000001', 'cargo' => 'Líder', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Gabriela', 'apellidos' => 'Torres', 'email' => 'gtorres@email.com', 'telefono' => '+58 412 8000002', 'cargo' => 'Servidor', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Ricardo', 'apellidos' => 'Vargas', 'email' => 'rvargas@email.com', 'telefono' => '+58 412 8000003', 'cargo' => 'Líder', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Andrea', 'apellidos' => 'Soto', 'email' => 'asoto@email.com', 'telefono' => '+58 412 8000004', 'cargo' => 'Estudiante', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Fernando', 'apellidos' => 'Rojas', 'email' => 'frojas@email.com', 'telefono' => '+58 412 8000005', 'cargo' => 'Líder', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Daniela', 'apellidos' => 'Mejía', 'email' => 'dmejia@email.com', 'telefono' => '+58 412 8000006', 'cargo' => 'Estudiante', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Miguel', 'apellidos' => 'Castro', 'email' => 'mcastro@email.com', 'telefono' => '+58 412 8000007', 'cargo' => 'Servidor', 'pastor_id' => $pastorManuel->id],
            ['nombres' => 'Natalia', 'apellidos' => 'Ortiz', 'email' => 'nortiz@email.com', 'telefono' => '+58 412 8000008', 'cargo' => 'Estudiante', 'pastor_id' => $pastorManuel->id],

            // === Pastor Patricia's active disciples ===
            ['nombres' => 'Héctor', 'apellidos' => 'Luna', 'email' => 'hluna@email.com', 'telefono' => '+58 412 8000009', 'cargo' => 'Líder', 'pastor_id' => $pastorPatricia->id],
            ['nombres' => 'Valentina', 'apellidos' => 'Paredes', 'email' => 'vparedes@email.com', 'telefono' => '+58 412 8000010', 'cargo' => 'Servidor', 'pastor_id' => $pastorPatricia->id],
            ['nombres' => 'Camilo', 'apellidos' => 'Nieto', 'email' => 'cnieto@email.com', 'telefono' => '+58 412 8000011', 'cargo' => 'Estudiante', 'pastor_id' => $pastorPatricia->id],
            ['nombres' => 'Adriana', 'apellidos' => 'Rivas', 'email' => 'arivas@email.com', 'telefono' => '+58 412 8000012', 'cargo' => 'Líder', 'pastor_id' => $pastorPatricia->id],
            ['nombres' => 'Javier', 'apellidos' => 'Campos', 'email' => 'jcampos@email.com', 'telefono' => '+58 412 8000013', 'cargo' => 'Servidor', 'pastor_id' => $pastorPatricia->id],
            ['nombres' => 'Isabel', 'apellidos' => 'Fuentes', 'email' => 'ifuentes@email.com', 'telefono' => '+58 412 8000014', 'cargo' => 'Estudiante', 'pastor_id' => $pastorPatricia->id],

            // === NO current pastor (sin tutor actual) ===
            ['nombres' => 'Diego', 'apellidos' => 'Salazar', 'email' => 'dsalazar@email.com', 'telefono' => '+58 412 8000015', 'cargo' => 'Estudiante', 'pastor_id' => null],
            ['nombres' => 'Rosa', 'apellidos' => 'Arias', 'email' => 'rarias@email.com', 'telefono' => '+58 412 8000016', 'cargo' => 'Servidor', 'pastor_id' => null],
            ['nombres' => 'Esteban', 'apellidos' => 'Ponce', 'email' => 'eponce@email.com', 'telefono' => '+58 412 8000017', 'cargo' => 'Estudiante', 'pastor_id' => null],
            ['nombres' => 'Mariana', 'apellidos' => 'Galindo', 'email' => 'mgalindo@email.com', 'telefono' => '+58 412 8000018', 'cargo' => 'Estudiante', 'pastor_id' => null],
        ];

        $personas = [];
        foreach ($congregants as $c) {
            $personas[] = Persona::create([
                'nombres' => $c['nombres'],
                'apellidos' => $c['apellidos'],
                'email' => $c['email'],
                'telefono' => $c['telefono'],
                'cargo' => $c['cargo'],
                'pastor_id' => $c['pastor_id'],
                'bautismo_agua' => true,
                'bautismo_espiritu' => true,
                'se_congrega' => true,
            ]);
        }

        $adminUser = \App\Models\User::where('email', 'admin@bpb.com')->first();
        $adminId = $adminUser?->id ?? 1;

        // ── Historial records ──

        // --- Active disciples (pastor_id already set) — record their assignment date ---
        $activeWithManuel = Persona::where('pastor_id', $pastorManuel->id)
            ->whereNotIn('id', [$pastorManuel->id, $pastorPatricia->id])
            ->get();
        foreach ($activeWithManuel as $i => $p) {
            DiscipuladoHistorial::create([
                'persona_id' => $p->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $pastorManuel->id,
                'fecha_cambio' => $now->copy()->subMonths(rand(3, 12))->subDays(rand(0, 28)),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignación inicial de discipulado',
            ]);
        }

        $activeWithPatricia = Persona::where('pastor_id', $pastorPatricia->id)
            ->whereNotIn('id', [$pastorManuel->id, $pastorPatricia->id])
            ->get();
        foreach ($activeWithPatricia as $p) {
            DiscipuladoHistorial::create([
                'persona_id' => $p->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $pastorPatricia->id,
                'fecha_cambio' => $now->copy()->subMonths(rand(2, 10))->subDays(rand(0, 28)),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignación inicial de discipulado',
            ]);
        }

        // --- Reassignments: people who CHANGED pastor ---
        // Héctor was with Manuel, now with Patricia
        $hector = Persona::where('email', 'hluna@email.com')->first();
        if ($hector) {
            DiscipuladoHistorial::create([
                'persona_id' => $hector->id,
                'tutor_anterior_id' => $pastorManuel->id,
                'tutor_nuevo_id' => $pastorPatricia->id,
                'fecha_cambio' => $now->copy()->subMonths(2),
                'cambiado_por' => $adminId,
                'motivo' => 'Reasignación por cercanía geográfica con la nueva tutora',
            ]);
            DiscipuladoHistorial::create([
                'persona_id' => $hector->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $pastorManuel->id,
                'fecha_cambio' => $now->copy()->subMonths(8),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignación inicial de discipulado',
            ]);
        }

        // Valentina was with Manuel, now with Patricia
        $valentina = Persona::where('email', 'vparedes@email.com')->first();
        if ($valentina) {
            DiscipuladoHistorial::create([
                'persona_id' => $valentina->id,
                'tutor_anterior_id' => $pastorManuel->id,
                'tutor_nuevo_id' => $pastorPatricia->id,
                'fecha_cambio' => $now->copy()->subMonths(1)->subDays(15),
                'cambiado_por' => $adminId,
                'motivo' => 'Rotación de líderes — mejor compatibilidad',
            ]);
            DiscipuladoHistorial::create([
                'persona_id' => $valentina->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $pastorManuel->id,
                'fecha_cambio' => $now->copy()->subMonths(6),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignación inicial de discipulado',
            ]);
        }

        // --- People with NO current pastor but WITH history ---
        $sinPastor = Persona::whereNull('pastor_id')
            ->whereNotIn('id', [$pastorManuel->id, $pastorPatricia->id])
            ->get();

        foreach ($sinPastor as $i => $p) {
            // Each had a pastor in the past
            $tutor = $i % 2 === 0 ? $pastorManuel : $pastorPatricia;

            // Create assignment history
            DiscipuladoHistorial::create([
                'persona_id' => $p->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $tutor->id,
                'fecha_cambio' => $now->copy()->subMonths(rand(6, 18))->subDays(rand(0, 28)),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignación inicial de discipulado',
            ]);

            // Then they were unassigned (tutor_nuevo_id = null)
            DiscipuladoHistorial::create([
                'persona_id' => $p->id,
                'tutor_anterior_id' => $tutor->id,
                'tutor_nuevo_id' => null,
                'fecha_cambio' => $now->copy()->subMonths(rand(1, 3)),
                'cambiado_por' => $adminId,
                'motivo' => $i % 2 === 0
                    ? 'Persona dejó de congregarse temporalmente'
                    : 'Reestructuración del ministerio de discipulado',
            ]);
        }

        $this->command?->info('DiscipuladoDemoSeeder: ' . count($personas) . ' personas + historial de discipulado creado.');
    }
}
