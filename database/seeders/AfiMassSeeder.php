<?php

namespace Database\Seeders;

use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class AfiMassSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // Get existing cohortes
        $cohAfirmate = Cohorte::where('nombre', 'like', '%Afírmate%')->first();
        $cohFormate = Cohorte::where('nombre', 'like', '%Fórmate%')->first();
        $cohIntegrate = Cohorte::where('nombre', 'like', '%Intégrate%')->first();

        // Create a second cohorte for each level (historical ones)
        $cohAfirmate2025 = Cohorte::firstOrCreate(
            ['nombre' => 'Cohorte Afírmate 2025-II'],
            ['afi_level_id' => 1, 'fecha_inicio' => '2025-08-01', 'activa' => false, 'seccion' => 'B']
        );
        $cohFormate2025 = Cohorte::firstOrCreate(
            ['nombre' => 'Cohorte Fórmate 2025-II'],
            ['afi_level_id' => 2, 'fecha_inicio' => '2025-08-01', 'activa' => false, 'seccion' => 'B']
        );
        $cohIntegrate2025 = Cohorte::firstOrCreate(
            ['nombre' => 'Cohorte Intégrate 2025-I'],
            ['afi_level_id' => 3, 'fecha_inicio' => '2025-03-01', 'activa' => false, 'seccion' => 'A']
        );

        // Get some personas to enroll (skip those already in AFI)
        $existingAfiIds = AfiStudent::pluck('persona_id')->all();
        $availablePersonas = Persona::whereNotIn('id', $existingAfiIds)
            ->inRandomOrder()
            ->limit(20)
            ->get();

        $pastorManuelId = Persona::where('email', 'mgarcia@bpb.com')->value('id');
        $pastorPatriciaId = Persona::where('email', 'prodriguez@bpb.com')->value('id');

        // Helper
        $enroll = function ($personaId, $levelId, $cohorte, $joinedAt, $mentorId = null, $isPremium = false) {
            $exists = AfiStudent::where('persona_id', $personaId)
                ->where('afi_level_id', $levelId)
                ->exists();
            if ($exists) return;

            AfiStudent::create([
                'persona_id' => $personaId,
                'afi_level_id' => $levelId,
                'cohorte_id' => $cohorte->id,
                'mentor_id' => $mentorId,
                'joined_at' => $joinedAt,
                'is_premium' => $isPremium,
                'is_featured' => false,
                'testimony_es' => null,
                'testimony_en' => null,
            ]);
        };

        // ── Enroll personas in historical cohortes first, then active ones ──
        foreach ($availablePersonas as $i => $p) {
            $mentor = $i % 2 === 0 ? $pastorManuelId : $pastorPatriciaId;

            // Level 1: Afírmate 2025 (historical) — everyone did level 1
            $enroll($p->id, 1, $cohAfirmate2025, $now->copy()->subMonths(14)->subDays($i * 7), $mentor);

            // Some also did level 2: Fórmate 2025 (historical)
            if ($i < 14) {
                $enroll($p->id, 2, $cohFormate2025, $now->copy()->subMonths(8)->subDays($i * 5), $mentor);
            }

            // Some did level 3: Intégrate 2025 (historical)
            if ($i < 8) {
                $enroll($p->id, 3, $cohIntegrate2025, $now->copy()->subMonths(3)->subDays($i * 3), $mentor);
            }

            // Active enrollments: some are currently in active cohortes
            if ($i < 10 && $cohAfirmate) {
                $enroll($p->id, 1, $cohAfirmate, $now->copy()->subMonths(2)->subDays($i), $mentor, $i < 4);
            }
            if ($i < 6 && $cohFormate) {
                $enroll($p->id, 2, $cohFormate, $now->copy()->subMonths(2)->subDays($i), $mentor, $i < 2);
            }
            if ($i < 4 && $cohIntegrate) {
                $enroll($p->id, 3, $cohIntegrate, $now->copy()->subMonths(1)->subDays($i), $mentor, true);
            }
        }

        // ── Also enroll Roberto (he should be in AFI too) ──
        $roberto = Persona::where('email', 'rquintero@email.com')->first();
        if ($roberto && !in_array($roberto->id, $existingAfiIds)) {
            $enroll($roberto->id, 1, $cohAfirmate2025, $now->copy()->subMonths(14), $pastorManuelId);
            $enroll($roberto->id, 2, $cohFormate2025, $now->copy()->subMonths(8), $pastorPatriciaId);
            $enroll($roberto->id, 3, $cohIntegrate2025, $now->copy()->subMonths(3), $pastorManuelId);
            if ($cohIntegrate) {
                $enroll($roberto->id, 3, $cohIntegrate, $now->copy()->subMonth(), $pastorManuelId, true);
            }
        }

        // ── Carmen too ──
        $carmen = Persona::where('email', 'chidalgo@email.com')->first();
        if ($carmen && !in_array($carmen->id, $existingAfiIds)) {
            $enroll($carmen->id, 1, $cohAfirmate2025, $now->copy()->subMonths(15), $pastorPatriciaId);
            $enroll($carmen->id, 2, $cohFormate2025, $now->copy()->subMonths(9), $pastorPatriciaId);
            if ($cohFormate) {
                $enroll($carmen->id, 2, $cohFormate, $now->copy()->subMonths(2), $pastorPatriciaId, true);
            }
        }

        $total = AfiStudent::count();
        $this->command?->info("AfiMassSeeder: {$total} inscripciones AFI totales.");
    }
}
