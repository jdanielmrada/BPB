<?php

namespace Database\Seeders;

use App\Models\DiscipuladoHistorial;
use App\Models\Persona;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DiscipuladoComplejoSeeder extends Seeder
{
    public function run(): void
    {
        $pastorManuel = Persona::where('email', 'mgarcia@bpb.com')->first();
        $pastorPatricia = Persona::where('email', 'prodriguez@bpb.com')->first();

        if (!$pastorManuel || !$pastorPatricia) {
            $this->command?->warn('Pastores no encontrados.');
            return;
        }

        $adminUser = \App\Models\User::where('email', 'admin@bpb.com')->first();
        $adminId = $adminUser?->id ?? 1;
        $now = Carbon::now();

        // ── Create 3 "extra pastors" for rich tutor history ──
        $pastorRuben = Persona::create([
            'nombres' => 'Rubén', 'apellidos' => 'Figueroa',
            'email' => 'rfigueroa@bpb.com', 'telefono' => '+58 412 9000001',
            'cargo' => 'Pastor', 'pastor_id' => $pastorManuel->id,
            'bautismo_agua' => true, 'bautismo_espiritu' => true, 'se_congrega' => true,
        ]);
        $pastorDiana = Persona::create([
            'nombres' => 'Diana', 'apellidos' => 'León',
            'email' => 'dleon@bpb.com', 'telefono' => '+58 412 9000002',
            'cargo' => 'Pastor', 'pastor_id' => $pastorPatricia->id,
            'bautismo_agua' => true, 'bautismo_espiritu' => true, 'se_congrega' => true,
        ]);
        $pastorSamuel = Persona::create([
            'nombres' => 'Samuel', 'apellidos' => 'Reyes',
            'email' => 'sreyes@bpb.com', 'telefono' => '+58 412 9000003',
            'cargo' => 'Pastor', 'pastor_id' => $pastorManuel->id,
            'bautismo_agua' => true, 'bautismo_espiritu' => true, 'se_congrega' => true,
        ]);

        // ── ROBERTO: 5 tutores históricos + actual activo + es tutor de otros ──
        $roberto = Persona::create([
            'nombres' => 'Roberto', 'apellidos' => 'Quintero',
            'email' => 'rquintero@email.com', 'telefono' => '+58 412 9000010',
            'cargo' => 'Líder', 'pastor_id' => $pastorRuben->id,
            'bautismo_agua' => true, 'bautismo_espiritu' => true, 'se_congrega' => true,
        ]);

        // Roberto's tutor timeline: Samuel → Diana → Patricia → Manuel → Rubén (current)
        $tutorsRoberto = [$pastorSamuel, $pastorDiana, $pastorPatricia, $pastorManuel, $pastorRuben];
        $prev = null;
        foreach ($tutorsRoberto as $i => $tutor) {
            DiscipuladoHistorial::create([
                'persona_id' => $roberto->id,
                'tutor_anterior_id' => $prev?->id,
                'tutor_nuevo_id' => $tutor->id,
                'fecha_cambio' => $now->copy()->subMonths((5 - $i) * 4)->subDays(rand(0, 10)),
                'cambiado_por' => $adminId,
                'motivo' => match ($i) {
                    0 => 'Primera asignación al ingresar a la iglesia',
                    1 => 'Rotación por zona geográfica',
                    2 => 'Cambio de líder por disponibilidad',
                    3 => 'Reasignación por crecimiento espiritual',
                    4 => 'Asignación a nuevo mentor para etapa de liderazgo',
                    default => 'Reasignación pastoral',
                },
            ]);
            $prev = $tutor;
        }

        // Roberto tutors 5 people
        $robertoDiscipulos = [];
        for ($i = 1; $i <= 5; $i++) {
            $d = Persona::create([
                'nombres' => "Discípulo{$i}", 'apellidos' => "de Roberto",
                'email' => "rdis{$i}@email.com", 'telefono' => "+58 412 90100{$i}0",
                'cargo' => 'Estudiante', 'pastor_id' => $roberto->id,
                'bautismo_agua' => true, 'se_congrega' => true,
            ]);
            $robertoDiscipulos[] = $d;
            DiscipuladoHistorial::create([
                'persona_id' => $d->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $roberto->id,
                'fecha_cambio' => $now->copy()->subMonths(rand(1, 6)),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignado a Roberto para discipulado',
            ]);
        }

        // ── CARMEN: 4 tutores históricos + actual activo + es tutora ──
        $carmen = Persona::create([
            'nombres' => 'Carmen', 'apellidos' => 'Hidalgo',
            'email' => 'chidalgo@email.com', 'telefono' => '+58 412 9000011',
            'cargo' => 'Líder', 'pastor_id' => $pastorDiana->id,
            'bautismo_agua' => true, 'bautismo_espiritu' => true, 'se_congrega' => true,
        ]);

        $tutorsCarmen = [$pastorSamuel, $pastorManuel, $pastorPatricia, $pastorDiana];
        $prev = null;
        foreach ($tutorsCarmen as $i => $tutor) {
            DiscipuladoHistorial::create([
                'persona_id' => $carmen->id,
                'tutor_anterior_id' => $prev?->id,
                'tutor_nuevo_id' => $tutor->id,
                'fecha_cambio' => $now->copy()->subMonths((4 - $i) * 5)->subDays(rand(0, 10)),
                'cambiado_por' => $adminId,
                'motivo' => match ($i) {
                    0 => 'Asignación inicial',
                    1 => 'Cambio por reestructuración',
                    2 => 'Rotación ministerial',
                    3 => 'Nueva tutora asignada para etapa avanzada',
                    default => 'Reasignación',
                },
            ]);
            $prev = $tutor;
        }

        // Carmen tutors 3 people
        for ($i = 1; $i <= 3; $i++) {
            $d = Persona::create([
                'nombres' => "Discípula{$i}", 'apellidos' => "de Carmen",
                'email' => "cdis{$i}@email.com", 'telefono' => "+58 412 90200{$i}0",
                'cargo' => 'Estudiante', 'pastor_id' => $carmen->id,
                'bautismo_agua' => true, 'se_congrega' => true,
            ]);
            DiscipuladoHistorial::create([
                'persona_id' => $d->id,
                'tutor_anterior_id' => null,
                'tutor_nuevo_id' => $carmen->id,
                'fecha_cambio' => $now->copy()->subMonths(rand(1, 5)),
                'cambiado_por' => $adminId,
                'motivo' => 'Asignada a Carmen para discipulado',
            ]);
        }

        // ── One person with NO current tutor but RICH history (6 tutors) ──
        $martin = Persona::create([
            'nombres' => 'Martín', 'apellidos' => 'Uzcátegui',
            'email' => 'muzcategui@email.com', 'telefono' => '+58 412 9000012',
            'cargo' => 'Estudiante', 'pastor_id' => null,
            'bautismo_agua' => true, 'se_congrega' => true,
        ]);

        $tutorsMartin = [$pastorSamuel, $pastorManuel, $pastorDiana, $pastorPatricia, $pastorRuben, $pastorDiana];
        $prev = null;
        foreach ($tutorsMartin as $i => $tutor) {
            DiscipuladoHistorial::create([
                'persona_id' => $martin->id,
                'tutor_anterior_id' => $prev?->id,
                'tutor_nuevo_id' => $tutor->id,
                'fecha_cambio' => $now->copy()->subMonths((6 - $i) * 3)->subDays(rand(0, 10)),
                'cambiado_por' => $adminId,
                'motivo' => "Cambio de tutor #" . ($i + 1),
            ]);
            $prev = $tutor;
        }
        // Last entry: Martín was unassigned (tutor removed)
        DiscipuladoHistorial::create([
            'persona_id' => $martin->id,
            'tutor_anterior_id' => $pastorDiana->id,
            'tutor_nuevo_id' => null,
            'fecha_cambio' => $now->copy()->subMonth(),
            'cambiado_por' => $adminId,
            'motivo' => 'Persona en pausa — no asiste actualmente',
        ]);

        // ── Create extra "sin pastor" people with history ──
        $extraSinPastor = [
            ['nombres' => 'Lorena', 'apellidos' => 'Bermúdez', 'email' => 'lbermudez@email.com'],
            ['nombres' => 'Oscar', 'apellidos' => 'Delgado', 'email' => 'odelgado@email.com'],
            ['nombres' => 'Teresa', 'apellidos' => 'Navarro', 'email' => 'tnavarro@email.com'],
            ['nombres' => 'Felipe', 'apellidos' => 'Escobar', 'email' => 'fescobar@email.com'],
            ['nombres' => 'Verónica', 'apellidos' => 'Calderón', 'email' => 'vcalderon@email.com'],
        ];

        foreach ($extraSinPastor as $i => $e) {
            $p = Persona::create([
                'nombres' => $e['nombres'], 'apellidos' => $e['apellidos'],
                'email' => $e['email'], 'telefono' => '+58 412 90300' . $i . '0',
                'cargo' => 'Estudiante', 'pastor_id' => null,
                'bautismo_agua' => true, 'se_congrega' => true,
            ]);

            // Each had 1-3 tutors in the past
            $tutor = $i % 2 === 0 ? $pastorManuel : $pastorPatricia;
            for ($j = 0; $j <= $i % 3; $j++) {
                $thisTutor = $j === 0 ? $tutor : ($j % 2 === 0 ? $pastorManuel : $pastorPatricia);
                DiscipuladoHistorial::create([
                    'persona_id' => $p->id,
                    'tutor_anterior_id' => $j > 0 ? ($j % 2 === 0 ? $pastorManuel->id : $pastorPatricia->id) : null,
                    'tutor_nuevo_id' => $thisTutor->id,
                    'fecha_cambio' => $now->copy()->subMonths(rand(4, 12) - $j * 3),
                    'cambiado_por' => $adminId,
                    'motivo' => 'Asignación pastoral',
                ]);
            }
            // Unassign
            DiscipuladoHistorial::create([
                'persona_id' => $p->id,
                'tutor_anterior_id' => $p->id % 2 === 0 ? $pastorManuel->id : $pastorPatricia->id,
                'tutor_nuevo_id' => null,
                'fecha_cambio' => $now->copy()->subMonths(rand(1, 2)),
                'cambiado_por' => $adminId,
                'motivo' => $i < 2 ? 'Dejó de congregarse' : 'En proceso de reasignación',
            ]);
        }

        // ── Make some existing personas tutors (recursive) ──
        $juanPerez = Persona::where('email', 'jperez@gmail.com')->first();
        $laura = Persona::where('email', 'lmartinez@gmail.com')->first();

        if ($juanPerez) {
            $d1 = Persona::create([
                'nombres' => 'Pedro', 'apellidos' => 'Núñez',
                'email' => 'pnunez@email.com', 'telefono' => '+58 412 9040001',
                'cargo' => 'Servidor', 'pastor_id' => $juanPerez->id,
                'bautismo_agua' => true, 'se_congrega' => true,
            ]);
            DiscipuladoHistorial::create([
                'persona_id' => $d1->id,
                'tutor_anterior_id' => null, 'tutor_nuevo_id' => $juanPerez->id,
                'fecha_cambio' => $now->copy()->subMonths(3),
                'cambiado_por' => $adminId, 'motivo' => 'Asignado a Juan Pérez',
            ]);
        }

        if ($laura) {
            $d2 = Persona::create([
                'nombres' => 'Elena', 'apellidos' => 'Márquez',
                'email' => 'emarquez@email.com', 'telefono' => '+58 412 9040002',
                'cargo' => 'Servidor', 'pastor_id' => $laura->id,
                'bautismo_agua' => true, 'se_congrega' => true,
            ]);
            DiscipuladoHistorial::create([
                'persona_id' => $d2->id,
                'tutor_anterior_id' => null, 'tutor_nuevo_id' => $laura->id,
                'fecha_cambio' => $now->copy()->subMonths(2),
                'cambiado_por' => $adminId, 'motivo' => 'Asignada a Laura Martínez',
            ]);
        }

        $this->command?->info('DiscipuladoComplejoSeeder: casos densos creados (Roberto 5 tutores + 5 discípulos, Carmen 4+3, Martín 6 tutores sin actual, +5 sin pastor).');
    }
}
