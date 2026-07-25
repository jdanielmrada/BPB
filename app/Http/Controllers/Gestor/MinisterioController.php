<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Ministerio;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MinisterioController extends Controller
{
    public function index(Request $request)
    {
        $query = Ministerio::query()
            ->with('lider')
            ->withCount('servidoresActivos as servidores_count');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('nombre', 'like', "%{$search}%");
        }

        $ministerios = $query->orderBy('nombre')->paginate(10)->withQueryString();

        return Inertia::render('Gestor/Ministerios/Index', [
            'ministerios' => $ministerios,
            'filters' => $request->only('search'),
        ]);
    }

    public function create()
    {
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Ministerios/Create', [
            'personas' => $personas,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:1000',
            'lider_id' => 'nullable|integer|exists:personas,id',
            'servidores' => 'nullable|array',
            'servidores.*.persona_id' => 'required_with:servidores|integer|exists:personas,id',
            'servidores.*.rol' => 'required_with:servidores|string|in:administrador,miembro',
        ]);

        $servidores = $validated['servidores'] ?? [];
        $tieneAdmin = !empty(array_filter($servidores, fn($s) => ($s['rol'] ?? '') === 'administrador'));
        if (!$tieneAdmin) {
            return back()->withErrors(['servidores' => 'Cada ministerio debe tener al menos un administrador.'])->withInput();
        }

        $primerAdmin = collect($servidores)->first(fn($s) => ($s['rol'] ?? '') === 'administrador');
        $liderId = $primerAdmin ? (int) $primerAdmin['persona_id'] : null;

        $ministerio = Ministerio::create([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'lider_id' => $liderId,
        ]);

        $this->syncServidores($ministerio, $servidores);

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio creado correctamente.');
    }

    public function show(Ministerio $ministerio)
    {
        $ministerio->load(['lider', 'servidores' => function ($q) {
            $q->wherePivotNull('leaved_at');
        }]);

        return Inertia::render('Gestor/Ministerios/Show', [
            'ministerio' => $ministerio,
        ]);
    }

    public function edit(Ministerio $ministerio)
    {
        $ministerio->load(['servidores' => function ($q) {
            $q->wherePivotNull('leaved_at');
        }]);
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Ministerios/Edit', [
            'ministerio' => $ministerio,
            'personas' => $personas,
        ]);
    }

    public function update(Request $request, Ministerio $ministerio)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:1000',
            'lider_id' => 'nullable|integer|exists:personas,id',
            'servidores' => 'nullable|array',
            'servidores.*.persona_id' => 'required_with:servidores|integer|exists:personas,id',
            'servidores.*.rol' => 'required_with:servidores|string|in:administrador,miembro',
        ]);

        $servidores = $validated['servidores'] ?? [];
        $tieneAdmin = !empty(array_filter($servidores, fn($s) => ($s['rol'] ?? '') === 'administrador'));
        if (!$tieneAdmin) {
            return back()->withErrors(['servidores' => 'Cada ministerio debe tener al menos un administrador.'])->withInput();
        }

        $primerAdmin = collect($servidores)->first(fn($s) => ($s['rol'] ?? '') === 'administrador');
        $liderId = $primerAdmin ? (int) $primerAdmin['persona_id'] : null;

        $ministerio->update([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'lider_id' => $liderId,
        ]);

        $this->syncServidores($ministerio, $servidores);

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio actualizado correctamente.');
    }

    public function destroy(Ministerio $ministerio)
    {
        $ministerio->delete();

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio eliminado correctamente.');
    }

    private function syncServidores(Ministerio $ministerio, array $servidores): void
    {
        $newIds = array_map(fn($s) => (int) $s['persona_id'], $servidores);

        // Mark removed servidores as leaved
        $ministerio->servidores()
            ->wherePivotNull('leaved_at')
            ->whereNotIn('persona_id', $newIds)
            ->each(function ($persona) use ($ministerio) {
                $ministerio->servidores()->updateExistingPivot($persona->id, [
                    'leaved_at' => now(),
                ]);
            });

        // Upsert current servidores (restore if they were previously leaved, or create new)
        foreach ($servidores as $s) {
            $personaId = (int) $s['persona_id'];
            $existing = $ministerio->servidores()->where('persona_id', $personaId)->first();

            if ($existing) {
                $ministerio->servidores()->updateExistingPivot($personaId, [
                    'rol' => $s['rol'],
                    'leaved_at' => null,
                ]);
            } else {
                $ministerio->servidores()->attach($personaId, [
                    'rol' => $s['rol'],
                ]);
            }
        }
    }
}
