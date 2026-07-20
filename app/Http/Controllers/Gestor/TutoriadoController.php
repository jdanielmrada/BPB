<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Persona;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class TutoriadoController extends Controller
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

        return Inertia::render('Gestor/Tutoriado/Dashboard', [
            'stats' => [
                'totalPersonas' => $totalPersonas,
                'conTutor' => $conTutor,
                'sinTutor' => $sinTutor,
                'tutoresActivos' => $tutoresActivos,
            ],
            'topTutores' => $topTutores,
            'sinTutorList' => $sinTutorList,
        ]);
    }

    /**
     * Paginated list of personas filtered by tutoriado stat type.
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
            ->with(['pastor:id,nombres,apellidos', 'historialTutoriado' => function ($q) {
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
                $latestHistorial = $p->historialTutoriado->first();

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
}
