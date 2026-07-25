<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Persona;
use App\Models\DiscipuladoHistorial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DiscipuladoController extends Controller
{
    public function dashboard(): Response
    {
        $totalPersonas = Persona::count();
        $conTutor = Persona::whereNotNull('pastor_id')->count();
        $sinTutor = Persona::whereNull('pastor_id')->count();
        $tutoresActivos = Persona::whereHas('discipulos')->count();

        $topTutores = Persona::withCount('discipulos')
            ->having('discipulos_count', '>', 0)
            ->orderByDesc('discipulos_count')
            ->limit(10)
            ->get(['id', 'nombres', 'apellidos', 'cargo']);

        $sinTutorList = Persona::whereNull('pastor_id')
            ->orderBy('nombres')
            ->get(['id', 'nombres', 'apellidos', 'cargo']);

        // Pastores eligible as tutors: any persona whose cargo is in the
        // cargos_mentores whitelist (Pastor / Líder / Estudiante). Used by
        // the inline <select> dropdowns in PR 3 and by the AssignTutorModal
        // tutor picker.
        $cargosPermitidos = DB::table('cargos_mentores')->pluck('cargo')->all();
        $pastores = Persona::whereIn('cargo', $cargosPermitidos)
            ->orderBy('nombres')
            ->get(['id', 'nombres', 'apellidos', 'cargo']);

        return Inertia::render('Gestor/Discipulado/Dashboard', [
            'stats' => [
                'totalPersonas' => $totalPersonas,
                'conTutor' => $conTutor,
                'sinTutor' => $sinTutor,
                'tutoresActivos' => $tutoresActivos,
            ],
            'topTutores' => $topTutores,
            'sinTutorList' => $sinTutorList,
            'pastores' => $pastores,
        ]);
    }

    /**
     * Paginated list of personas filtered by discipulado stat type.
     *
     * Used by StatDetailModal to render a per-category drilldown table
     * (Total / Con Tutor / Sin Tutor / Tutores Activos). Each row carries
     * the data the modal needs without a second round-trip: persona
     * identity, cargo, current pastor, and the latest assignment date
     * pulled from tutoriado_historial.
     */
    public function detalle(string $type): JsonResponse
    {
        $query = Persona::query()
            ->with(['pastor:id,nombres,apellidos', 'historialDiscipulado' => function ($q) {
                $q->orderByDesc('fecha_cambio')->limit(1);
            }])
            ->select('id', 'cedula', 'nombres', 'apellidos', 'cargo', 'pastor_id');

        switch ($type) {
            case 'total':
                // All personas — no extra filter.
                break;
            case 'con-tutor':
                $query->whereNotNull('pastor_id');
                break;
            case 'sin-tutor':
                $query->whereNull('pastor_id');
                break;
            case 'tutores-activos':
                $query->whereHas('discipulos')->withCount('discipulos');
                break;
            default:
                abort(404, "Tipo '{$type}' no soportado.");
        }

        $personas = $query
            ->orderBy('nombres')
            ->paginate(15)
            ->through(function (Persona $p) use ($type) {
                $latestHistorial = $p->historialDiscipulado->first();

                return [
                    'id' => $p->id,
                    'nombres' => $p->nombres,
                    'apellidos' => $p->apellidos,
                    'cedula' => $p->cedula,
                    'cargo' => $p->cargo,
                    'pastor' => $p->pastor ? [
                        'id' => $p->pastor->id,
                        'nombres' => $p->pastor->nombres,
                        'apellidos' => $p->pastor->apellidos,
                    ] : null,
                    'fecha_asignacion' => $latestHistorial
                        ? $latestHistorial->fecha_cambio->format('Y-m-d')
                        : null,
                    // Only present for tutores-activos so the modal can show the count.
                    'discipulos_count' => $type === 'tutores-activos'
                        ? (int) $p->discipulos_count
                        : null,
                ];
            });

        return response()->json($personas);
    }

    /**
     * Assign a single persona to a tutor.
     *
     * Records the change in tutoriado_historial following the same
     * pattern as PersonaController@update (lines 160-169): the diff
     * between the original and new pastor_id is captured, and a new
     * historial row is created with auth user as cambiado_por.
     * No-op when the tutor is unchanged (no historial row written).
     */
    public function assign(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'persona_id' => 'required|integer|exists:personas,id',
            'tutor_id' => 'required|integer|exists:personas,id',
        ]);

        $persona = Persona::findOrFail($validated['persona_id']);
        $oldPastorId = $persona->getOriginal('pastor_id');
        $newPastorId = $validated['tutor_id'];

        DB::transaction(function () use ($persona, $oldPastorId, $newPastorId) {
            if ($oldPastorId !== $newPastorId) {
                DiscipuladoHistorial::create([
                    'persona_id' => $persona->id,
                    'tutor_anterior_id' => $oldPastorId,
                    'tutor_nuevo_id' => $newPastorId,
                    'fecha_cambio' => now(),
                    'cambiado_por' => auth()->id(),
                ]);
            }
            $persona->update(['pastor_id' => $newPastorId]);
        });

        return response()->json(['success' => true]);
    }

    /**
     * Batch assign multiple personas to a single tutor.
     *
     * Used by the AssignTutorModal (PR 3). All updates run in a single
     * transaction; if any selected persona already has a tutor, motivo
     * is required (server-side gate against race conditions — the
     * client also blocks this but cannot be trusted).
     */
    public function batchAssign(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'persona_ids' => 'required|array|min:1',
            'persona_ids.*' => 'integer|exists:personas,id',
            'tutor_id' => 'required|integer|exists:personas,id',
            'motivo' => 'nullable|string|max:500',
        ]);

        $personas = Persona::whereIn('id', $validated['persona_ids'])->get();
        $motivo = $validated['motivo'] ?? null;

        // If any selected persona already has a tutor, motivo becomes required.
        // This is the server-side guard against race conditions (two users
        // assigning the same persona simultaneously) — the client also blocks
        // submit, but the server is the authoritative gate.
        $hasExistingTutors = $personas->whereNotNull('pastor_id')->isNotEmpty();
        if ($hasExistingTutors && trim((string) $motivo) === '') {
            return response()->json([
                'success' => false,
                'message' => 'El motivo es obligatorio cuando se reasignan personas que ya tienen tutor.',
            ], 422);
        }

        DB::transaction(function () use ($personas, $validated, $motivo) {
            $newPastorId = $validated['tutor_id'];
            foreach ($personas as $persona) {
                $oldPastorId = $persona->getOriginal('pastor_id');
                if ($oldPastorId !== $newPastorId) {
                    DiscipuladoHistorial::create([
                        'persona_id' => $persona->id,
                        'tutor_anterior_id' => $oldPastorId,
                        'tutor_nuevo_id' => $newPastorId,
                        'fecha_cambio' => now(),
                        'cambiado_por' => auth()->id(),
                        'motivo' => $motivo,
                    ]);
                }
                $persona->update(['pastor_id' => $newPastorId]);
            }
        });

        return response()->json([
            'success' => true,
            'assigned' => $personas->count(),
            'skipped' => 0,
        ]);
    }
}
