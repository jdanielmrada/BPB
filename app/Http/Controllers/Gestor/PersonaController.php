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
        $query = Persona::query()->with([
            'pastor',
            'familias.personas',
            'user.roles',
            'historialTutoriado' => function ($q) {
                $q->with(['tutorAnterior', 'tutorNuevo', 'cambiadoPor'])
                    ->orderByDesc('fecha_cambio')
                    ->limit(5);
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

        // Auto-record tutoriado history when pastor_id changes.
        // Done BEFORE the update so getOriginal() still reflects the stored value
        // and the diff between old and new is correctly captured.
        $oldPastorId = $persona->getOriginal('pastor_id');
        $newPastorId = $validated['pastor_id'] ?? null;

        if ($oldPastorId !== $newPastorId) {
            \App\Models\TutoriadoHistorial::create([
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
            // tutoriado-interactivo chain) to detect reasignaciones and
            // toggle the required motivo textarea. Safe to expose — it's
            // already implicit in any persona row in the directorio.
            ->get(['id', 'nombres', 'apellidos', 'pastor_id']);

        return response()->json($results);
    }
}
