<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Familia;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FamiliaController extends Controller
{
    public function index(Request $request)
    {
        $query = Familia::query()->withCount('personas');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('nombre', 'like', "%{$search}%");
        }

        $familias = $query->orderBy('nombre')->paginate(10)->withQueryString();

        return Inertia::render('Gestor/Familias/Index', [
            'familias' => $familias,
            'filters' => $request->only('search'),
        ]);
    }

    public function create()
    {
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Familias/Create', [
            'personas' => $personas,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'direccion' => 'nullable|string|max:500',
            'telefono' => 'nullable|string|max:50',
            'notas' => 'nullable|string',
            'miembros' => 'nullable|array',
            'miembros.*.persona_id' => 'required_with:miembros|integer|exists:personas,id',
            'miembros.*.rol' => 'required_with:miembros|string|in:padre,madre,hijo,conyuge,tutor,otro',
        ]);

        $familia = Familia::create([
            'nombre' => $validated['nombre'],
            'direccion' => $validated['direccion'] ?? null,
            'telefono' => $validated['telefono'] ?? null,
            'notas' => $validated['notas'] ?? null,
        ]);

        $miembros = $validated['miembros'] ?? [];
        $syncPayload = [];
        foreach ($miembros as $m) {
            $syncPayload[$m['persona_id']] = ['rol' => $m['rol']];
        }
        $familia->personas()->sync($syncPayload);

        return redirect()->route('gestor.familias.index')->with('success', 'Familia creada correctamente.');
    }

    public function show(Familia $familia)
    {
        $familia->load('personas');

        return Inertia::render('Gestor/Familias/Show', [
            'familia' => $familia,
        ]);
    }

    public function edit(Familia $familia)
    {
        $familia->load('personas');
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Familias/Edit', [
            'familia' => $familia,
            'personas' => $personas,
        ]);
    }

    public function update(Request $request, Familia $familia)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'direccion' => 'nullable|string|max:500',
            'telefono' => 'nullable|string|max:50',
            'notas' => 'nullable|string',
            'miembros' => 'nullable|array',
            'miembros.*.persona_id' => 'required_with:miembros|integer|exists:personas,id',
            'miembros.*.rol' => 'required_with:miembros|string|in:padre,madre,hijo,conyuge,tutor,otro',
        ]);

        $familia->update([
            'nombre' => $validated['nombre'],
            'direccion' => $validated['direccion'] ?? null,
            'telefono' => $validated['telefono'] ?? null,
            'notas' => $validated['notas'] ?? null,
        ]);

        $miembros = $validated['miembros'] ?? [];
        $syncPayload = [];
        foreach ($miembros as $m) {
            $syncPayload[$m['persona_id']] = ['rol' => $m['rol']];
        }
        $familia->personas()->sync($syncPayload);

        return redirect()->route('gestor.familias.index')->with('success', 'Familia actualizada correctamente.');
    }

    public function destroy(Familia $familia)
    {
        $familia->delete();

        return redirect()->route('gestor.familias.index')->with('success', 'Familia eliminada correctamente.');
    }
}
