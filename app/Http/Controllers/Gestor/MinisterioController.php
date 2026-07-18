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
            ->withCount('servidores');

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
            'servidores.*.rol' => 'required_with:servidores|string|in:lider,servidor,colaborador,coordinador,otro',
        ]);

        $ministerio = Ministerio::create([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'lider_id' => $validated['lider_id'] ?? null,
        ]);

        $this->syncServidores($ministerio, $validated['servidores'] ?? [], $validated['lider_id'] ?? null);

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio creado correctamente.');
    }

    public function show(Ministerio $ministerio)
    {
        $ministerio->load(['lider', 'servidores']);

        return Inertia::render('Gestor/Ministerios/Show', [
            'ministerio' => $ministerio,
        ]);
    }

    public function edit(Ministerio $ministerio)
    {
        $ministerio->load('servidores');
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
            'servidores.*.rol' => 'required_with:servidores|string|in:lider,servidor,colaborador,coordinador,otro',
        ]);

        $ministerio->update([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'lider_id' => $validated['lider_id'] ?? null,
        ]);

        $this->syncServidores($ministerio, $validated['servidores'] ?? [], $validated['lider_id'] ?? null);

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio actualizado correctamente.');
    }

    public function destroy(Ministerio $ministerio)
    {
        $ministerio->delete();

        return redirect()->route('gestor.ministerios.index')->with('success', 'Ministerio eliminado correctamente.');
    }

    /**
     * Sync servidores to the pivot, EXCLUDING the current lider so the same
     * persona is not duplicated between the lider_id FK and the pivot.
     */
    private function syncServidores(Ministerio $ministerio, array $servidores, ?int $liderId): void
    {
        $syncPayload = [];
        foreach ($servidores as $s) {
            $personaId = (int) $s['persona_id'];
            if ($liderId !== null && $personaId === (int) $liderId) {
                continue;
            }
            $syncPayload[$personaId] = ['rol' => $s['rol']];
        }
        $ministerio->servidores()->sync($syncPayload);
    }
}
