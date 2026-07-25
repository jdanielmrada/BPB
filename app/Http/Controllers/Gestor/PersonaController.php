<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PersonaController extends Controller
{
    public function index(Request $request)
    {
        $query = Persona::query()->withCount('discipulos')->with([
            'pastor',
            'familias.personas',
            'user.roles',
            'historialDiscipulado' => function ($q) {
                $q->with(['tutorAnterior', 'tutorNuevo', 'cambiadoPor'])
                    ->orderByDesc('fecha_cambio')
                    ->limit(5);
            },
            'ministeriosActivos',
            'afiInscripciones' => function ($q) {
                $q->with(['level', 'cohorte'])
                    ->orderByDesc('joined_at')
                    ->limit(1);
            },
            'cohortesProfesor' => function ($q) {
                $q->with('level')
                    ->withCount('estudiantes')
                    ->orderByDesc('fecha_inicio')
                    ->limit(1);
            },
        ]);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('nombres', 'like', "%{$search}%")
                  ->orWhere('apellidos', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
        }

        $personas = $query->orderBy('nombres')->paginate(10)->withQueryString();
        $roles = \Spatie\Permission\Models\Role::select('id', 'name')->get();
        $cargos = \Illuminate\Support\Facades\DB::table('cargos_mentores')->pluck('cargo')->all();

        return Inertia::render('Gestor/Personas/Index', [
            'personas' => $personas,
            'filters' => $request->only('search'),
            'roles' => $roles,
            'cargos' => $cargos,
        ]);
    }

    public function create()
    {
        $cargosPermitidos = \Illuminate\Support\Facades\DB::table('cargos_mentores')->pluck('cargo')->toArray();
        $pastores = Persona::whereIn('cargo', $cargosPermitidos)
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();
        return Inertia::render('Gestor/Personas/Create', [
            'pastores' => $pastores,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombres' => 'required|string|max:255',
            'apellidos' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'profesion' => 'nullable|string|max:255',
            'bautismo_agua' => 'required|boolean',
            'fecha_bautismo_agua' => 'nullable|required_if:bautismo_agua,true|date',
            'bautismo_espiritu' => 'required|boolean',
            'se_congrega' => 'required|boolean',
            'pastor_id' => 'nullable|integer|exists:personas,id',
        ]);

        if (!$validated['bautismo_agua']) {
            $validated['fecha_bautismo_agua'] = null;
        }

        Persona::create($validated);

        return redirect()->route('gestor.personas.index')->with('success', 'Persona registrada correctamente.');
    }

    public function show(Persona $persona)
    {
        $persona->load(['pastor', 'familias.personas', 'user.roles']);
        return Inertia::render('Gestor/Personas/Show', [
            'persona' => $persona,
        ]);
    }

    public function edit(Persona $persona)
    {
        $cargosPermitidos = \Illuminate\Support\Facades\DB::table('cargos_mentores')->pluck('cargo')->toArray();
        $pastores = Persona::whereIn('cargo', $cargosPermitidos)
            ->where('id', '!=', $persona->id)
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Personas/Edit', [
            'persona' => $persona,
            'pastores' => $pastores,
        ]);
    }

    public function update(Request $request, Persona $persona)
    {
        $validated = $request->validate([
            'nombres' => 'required|string|max:255',
            'apellidos' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'profesion' => 'nullable|string|max:255',
            'bautismo_agua' => 'required|boolean',
            'fecha_bautismo_agua' => 'nullable|required_if:bautismo_agua,true|date',
            'bautismo_espiritu' => 'required|boolean',
            'se_congrega' => 'required|boolean',
            'pastor_id' => 'nullable|integer|exists:personas,id',
        ]);

        if (!$validated['bautismo_agua']) {
            $validated['fecha_bautismo_agua'] = null;
        }

        // Auto-record discipulado history when pastor_id changes.
        // Done BEFORE the update so getOriginal() still reflects the stored value
        // and the diff between old and new is correctly captured.
        $oldPastorId = $persona->getOriginal('pastor_id');
        $newPastorId = $validated['pastor_id'] ?? null;

        if ($oldPastorId !== $newPastorId) {
            \App\Models\DiscipuladoHistorial::create([
                'persona_id' => $persona->id,
                'tutor_anterior_id' => $oldPastorId,
                'tutor_nuevo_id' => $newPastorId,
                'fecha_cambio' => now(),
                'cambiado_por' => auth()->id(),
                'motivo' => $request->input('tutor_motivo'),
            ]);
        }

        $persona->update($validated);

        return redirect()->route('gestor.personas.index')->with('success', 'Persona actualizada correctamente.');
    }

    public function destroy(Persona $persona)
    {
        $persona->delete();

        return redirect()->route('gestor.personas.index')->with('success', 'Persona eliminada correctamente.');
    }

    public function mentoria(Persona $persona, Request $request)
    {
        $activeIds = Persona::where('pastor_id', $persona->id)->pluck('id');

        $discipulos = collect();

        foreach ($activeIds as $discipleId) {
            $disciple = Persona::find($discipleId);
            $lastAssignment = \App\Models\DiscipuladoHistorial::where('persona_id', $discipleId)
                ->where('tutor_nuevo_id', $persona->id)
                ->orderByDesc('fecha_cambio')
                ->first();

            $discipulos->push((object) [
                'id' => $disciple->id,
                'nombres' => $disciple->nombres,
                'apellidos' => $disciple->apellidos,
                'email' => $disciple->email,
                'telefono' => $disciple->telefono,
                'cargo' => $disciple->cargo,
                'status' => 'active',
                'started_at' => $lastAssignment?->fecha_cambio?->toDateString() ?? $disciple->created_at->toDateString(),
                'ended_at' => null,
                'motivo' => $lastAssignment?->motivo,
            ]);
        }

        $historicalAssignments = \App\Models\DiscipuladoHistorial::where('tutor_nuevo_id', $persona->id)
            ->whereNotIn('persona_id', $activeIds)
            ->with('persona')
            ->orderByDesc('fecha_cambio')
            ->get()
            ->unique('persona_id');

        foreach ($historicalAssignments as $hist) {
            if (!$hist->persona) continue;
            $discipulos->push((object) [
                'id' => $hist->persona->id,
                'nombres' => $hist->persona->nombres,
                'apellidos' => $hist->persona->apellidos,
                'email' => $hist->persona->email,
                'telefono' => $hist->persona->telefono,
                'cargo' => $hist->persona->cargo,
                'status' => 'historical',
                'started_at' => $hist->fecha_cambio->toDateString(),
                'ended_at' => null,
                'motivo' => $hist->motivo,
            ]);
        }

        if ($request->filled('search')) {
            $search = mb_strtolower($request->input('search'));
            $discipulos = $discipulos->filter(function ($d) use ($search) {
                return str_contains(mb_strtolower($d->nombres . ' ' . $d->apellidos), $search);
            });
        }

        if ($request->filled('status') && in_array($request->input('status'), ['active', 'historical'])) {
            $discipulos = $discipulos->where('status', $request->input('status'));
        }

        $page = (int) $request->input('page', 1);
        $perPage = 10;
        $total = $discipulos->count();
        $items = $discipulos->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $items,
            'current_page' => $page,
            'last_page' => (int) ceil($total / $perPage),
            'total' => $total,
        ]);
    }

    public function discipulado(Persona $persona, Request $request)
    {
        // Process in chronological order (ASC) so we can correctly compute
        // ended_at for each tutor period. Reversed at the end for display.
        $entries = \App\Models\DiscipuladoHistorial::where('persona_id', $persona->id)
            ->with(['tutorAnterior', 'tutorNuevo'])
            ->orderBy('fecha_cambio')
            ->get();

        $records = collect();
        $seenTutors = [];

        foreach ($entries as $entry) {
            if ($entry->tutor_nuevo_id && $entry->tutorNuevo) {
                $tutorId = $entry->tutor_nuevo_id;

                $isActive = $persona->pastor_id === $tutorId;

                $records->push((object) [
                    'id' => $entry->id,
                    'tutor_id' => $tutorId,
                    'tutor_nombres' => $entry->tutorNuevo->nombres,
                    'tutor_apellidos' => $entry->tutorNuevo->apellidos,
                    'tutor_cargo' => $entry->tutorNuevo->cargo,
                    'status' => $isActive ? 'active' : 'historical',
                    'started_at' => $entry->fecha_cambio->toDateString(),
                    'ended_at' => null,
                    'motivo' => $entry->motivo,
                ]);

                $seenTutors[$tutorId] = $records->count() - 1;
            }

            if ($entry->tutor_anterior_id && isset($seenTutors[$entry->tutor_anterior_id])) {
                $idx = $seenTutors[$entry->tutor_anterior_id];
                $records[$idx]->ended_at = $entry->fecha_cambio->toDateString();
            }
        }

        // Reverse so newest records appear first (active on top)
        $records = $records->reverse()->values();

        if ($request->filled('search')) {
            $search = mb_strtolower($request->input('search'));
            $records = $records->filter(function ($r) use ($search) {
                return str_contains(mb_strtolower($r->tutor_nombres . ' ' . $r->tutor_apellidos), $search);
            });
        }

        if ($request->filled('status') && in_array($request->input('status'), ['active', 'historical'])) {
            $records = $records->where('status', $request->input('status'));
        }

        $page = (int) $request->input('page', 1);
        $perPage = 10;
        $total = $records->count();
        $items = $records->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $items,
            'current_page' => $page,
            'last_page' => (int) ceil($total / $perPage),
            'total' => $total,
        ]);
    }

    public function ministerios(Persona $persona, Request $request)
    {
        $records = $persona->ministeriosComoServidor()
            ->orderBy('nombre')
            ->get()
            ->map(function ($m) {
                return (object) [
                    'id' => $m->id,
                    'nombre' => $m->nombre,
                    'descripcion' => $m->descripcion,
                    'rol' => $m->pivot->rol,
                    'status' => $m->pivot->leaved_at ? 'historical' : 'active',
                    'joined_at' => $m->pivot->created_at
                        ? \Carbon\Carbon::parse($m->pivot->created_at)->toDateString()
                        : null,
                    'leaved_at' => $m->pivot->leaved_at
                        ? \Carbon\Carbon::parse($m->pivot->leaved_at)->toDateString()
                        : null,
                ];
            })
            ->values();

        if ($request->filled('search')) {
            $search = mb_strtolower($request->input('search'));
            $records = $records->filter(fn($r) => str_contains(mb_strtolower($r->nombre), $search));
        }

        if ($request->filled('status') && in_array($request->input('status'), ['active', 'historical'])) {
            $records = $records->where('status', $request->input('status'));
        }

        $page = (int) $request->input('page', 1);
        $perPage = 10;
        $total = $records->count();
        $items = $records->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $items,
            'current_page' => $page,
            'last_page' => (int) ceil($total / $perPage),
            'total' => $total,
        ]);
    }

    public function afi(Persona $persona, Request $request)
    {
        $records = $persona->afiInscripciones()
            ->with(['level', 'cohorte', 'mentor'])
            ->orderByDesc('joined_at')
            ->get()
            ->map(function ($inscripcion) {
                $cohorte = $inscripcion->cohorte;
                $isActive = $cohorte && $cohorte->activa;

                return (object) [
                    'id' => $inscripcion->id,
                    'nivel' => $inscripcion->level?->name_es ?? 'Sin nivel',
                    'nivel_slug' => $inscripcion->level?->slug,
                    'nivel_color' => $inscripcion->level?->color_token,
                    'cohorte' => $cohorte?->nombre ?? 'Sin cohorte',
                    'cohorte_seccion' => $cohorte?->seccion,
                    'mentor_nombres' => $inscripcion->mentor?->nombres,
                    'mentor_apellidos' => $inscripcion->mentor?->apellidos,
                    'joined_at' => $inscripcion->joined_at?->toDateString(),
                    'status' => $isActive ? 'active' : 'historical',
                    'is_featured' => $inscripcion->is_featured,
                    'is_premium' => $inscripcion->is_premium,
                    'proyectos_count' => $inscripcion->proyectos()->count(),
                ];
            })
            ->values();

        if ($request->filled('search')) {
            $search = mb_strtolower($request->input('search'));
            $records = $records->filter(fn($r) =>
                str_contains(mb_strtolower($r->nivel . ' ' . $r->cohorte), $search)
            );
        }

        if ($request->filled('status') && in_array($request->input('status'), ['active', 'historical'])) {
            $records = $records->where('status', $request->input('status'));
        }

        $page = (int) $request->input('page', 1);
        $perPage = 10;
        $total = $records->count();
        $items = $records->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $items,
            'current_page' => $page,
            'last_page' => (int) ceil($total / $perPage),
            'total' => $total,
        ]);
    }

    public function profesor(Persona $persona, Request $request)
    {
        $records = $persona->cohortesProfesor()
            ->with('level')
            ->orderByDesc('fecha_inicio')
            ->get()
            ->map(function ($cohorte) {
                return (object) [
                    'id' => $cohorte->id,
                    'cohorte' => $cohorte->nombre,
                    'nivel' => $cohorte->level?->name_es ?? 'Sin nivel',
                    'nivel_color' => $cohorte->level?->color_token,
                    'seccion' => $cohorte->seccion,
                    'fecha_inicio' => $cohorte->fecha_inicio->toDateString(),
                    'status' => $cohorte->activa ? 'active' : 'historical',
                    'estudiantes_count' => $cohorte->estudiantes()->count(),
                ];
            })
            ->values();

        if ($request->filled('search')) {
            $search = mb_strtolower($request->input('search'));
            $records = $records->filter(fn($r) =>
                str_contains(mb_strtolower($r->cohorte . ' ' . $r->nivel), $search)
            );
        }

        if ($request->filled('status') && in_array($request->input('status'), ['active', 'historical'])) {
            $records = $records->where('status', $request->input('status'));
        }

        $page = (int) $request->input('page', 1);
        $perPage = 10;
        $total = $records->count();
        $items = $records->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $items,
            'current_page' => $page,
            'last_page' => (int) ceil($total / $perPage),
            'total' => $total,
        ]);
    }

    /**
     * Server-side JSON search for the directorio. Used by AFI enrollment
     * and any other multi-select UI that needs to look up a person without
     * preloading the full directorio client-side.
     *
     * Constraints (per persona-search-api spec):
     *  - Requires `auth` middleware only — NO `can:` (any authenticated
     *    gestor user may search).
     *  - Query MUST be at least 4 chars; shorter queries return [].
     *  - Max 20 results.
     *  - LIKE on `nombres` OR `apellidos` (partial match).
     */
    public function search(Request $request)
    {
        $q = trim((string) $request->input('q', ''));

        if (mb_strlen($q) < 4) {
            return response()->json([]);
        }

        $results = Persona::query()
            ->where(function ($query) use ($q) {
                $query->where('nombres', 'like', "%{$q}%")
                      ->orWhere('apellidos', 'like', "%{$q}%");
            })
            ->orderBy('nombres')
            ->limit(20)
            // `pastor_id` is needed by the AssignTutorModal (PR 3 of the
            // discipulado-interactivo chain) to detect reasignaciones and
            // toggle the required motivo textarea. Safe to expose — it's
            // already implicit in any persona row in the directorio.
            ->get(['id', 'nombres', 'apellidos', 'pastor_id']);

        return response()->json($results);
    }
}
