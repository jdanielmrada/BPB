<?php

namespace Database\Seeders;

use App\Models\Ministerio;
use App\Models\Persona;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class MinisterioMembershipSeeder extends Seeder
{
    public function run(): void
    {
        $danza = Ministerio::where('nombre', 'Danza')->first();
        $seguridad = Ministerio::where('nombre', 'Seguridad y Protocolo')->first();

        // Create more ministerios for richer data
        $alabanza = Ministerio::firstOrCreate(
            ['nombre' => 'Alabanza y Adoración'],
            ['descripcion' => 'Ministerio de música y adoración en los servicios.', 'lider_id' => Persona::where('email', 'mgarcia@bpb.com')->value('id')]
        );
        $ninos = Ministerio::firstOrCreate(
            ['nombre' => 'Niños'],
            ['descripcion' => 'Ministerio infantil — enseñanza bíblica para niños.', 'lider_id' => Persona::where('email', 'prodriguez@bpb.com')->value('id')]
        );
        $jovenes = Ministerio::firstOrCreate(
            ['nombre' => 'Jóvenes'],
            ['descripcion' => 'Ministerio juvenil — alcance y discipulado de jóvenes.', 'lider_id' => Persona::where('email', 'rquintero@email.com')->value('id')]
        );
        $intercesion = Ministerio::firstOrCreate(
            ['nombre' => 'Intercesión'],
            ['descripcion' => 'Ministerio de oración e intercesión.', 'lider_id' => Persona::where('email', 'chidalgo@email.com')->value('id')]
        );
        $misiones = Ministerio::firstOrCreate(
            ['nombre' => 'Misiones'],
            ['descripcion' => 'Alcance misionero local e internacional.', 'lider_id' => Persona::where('email', 'jperez@gmail.com')->value('id')]
        );

        $ministerios = [$danza, $seguridad, $alabanza, $ninos, $jovenes, $intercesion, $misiones];
        $now = Carbon::now();

        // Helper to assign
        $assign = function ($personaId, $ministerio, $rol, $leavedAt = null) use ($now) {
            $exists = \DB::table('ministerio_persona')
                ->where('persona_id', $personaId)
                ->where('ministerio_id', $ministerio->id)
                ->exists();
            if ($exists) return;

            \DB::table('ministerio_persona')->insert([
                'persona_id' => $personaId,
                'ministerio_id' => $ministerio->id,
                'rol' => $rol,
                'leaved_at' => $leavedAt,
                'created_at' => $now->copy()->subMonths(rand(1, 12)),
                'updated_at' => $now,
            ]);
        };

        // ── Roberto Quintero ──
        $roberto = Persona::where('email', 'rquintero@email.com')->value('id');
        if ($roberto) {
            $assign($roberto, $jovenes, 'administrador');
            $assign($roberto, $alabanza, 'miembro');
            $assign($roberto, $intercesion, 'miembro', $now->copy()->subMonths(2)->toDateTimeString()); // left
        }

        // ── Carmen Hidalgo ──
        $carmen = Persona::where('email', 'chidalgo@email.com')->value('id');
        if ($carmen) {
            $assign($carmen, $intercesion, 'administrador');
            $assign($carmen, $danza, 'miembro');
            $assign($carmen, $ninos, 'miembro', $now->copy()->subMonths(3)->toDateTimeString()); // left
        }

        // ── Juan Pérez ──
        $juan = Persona::where('email', 'jperez@gmail.com')->value('id');
        if ($juan) {
            $assign($juan, $seguridad, 'administrador');
            $assign($juan, $misiones, 'administrador');
            $assign($juan, $alabanza, 'miembro', $now->copy()->subMonths(6)->toDateTimeString()); // left
        }

        // ── Laura Martínez ──
        $laura = Persona::where('email', 'lmartinez@gmail.com')->value('id');
        if ($laura) {
            $assign($laura, $danza, 'administrador');
            $assign($laura, $ninos, 'miembro');
        }

        // ── Random assignments for other personas ──
        $allPersonas = Persona::whereNotIn('id', [$roberto, $carmen, $juan, $laura])
            ->inRandomOrder()
            ->limit(15)
            ->get();

        foreach ($allPersonas as $p) {
            // Assign 1-3 ministerios per person
            $count = rand(1, 3);
            $assigned = [];
            for ($i = 0; $i < $count; $i++) {
                $m = $ministerios[array_rand($ministerios)];
                if (in_array($m->id, $assigned)) continue;
                $assigned[] = $m->id;

                $rol = rand(0, 1) === 0 ? 'miembro' : 'administrador';
                $leaved = rand(0, 3) === 0 ? $now->copy()->subMonths(rand(1, 4))->toDateTimeString() : null;

                $assign($p->id, $m, $rol, $leaved);
            }
        }

        $total = \DB::table('ministerio_persona')->count();
        $this->command?->info("MinisterioMembershipSeeder: {$total} membresías creadas en {$total} registros.");
    }
}
