<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use App\Models\Cohorte;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CohorteController extends Controller
{
    public function index(Request $request)
    {
        $query = Cohorte::query()
            ->with(['level', 'profesor'])
            ->withCount('estudiantes');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('nombre', 'like', "%{$search}%");
        }

        if ($request->filled('afi_level_id')) {
            $query->where('afi_level_id', (int) $request->input('afi_level_id'));
        }

        $cohortes = $query->orderBy('fecha_inicio', 'desc')
            ->paginate(10)
            ->withQueryString();

        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();

        return Inertia::render('Gestor/Afi/Cohortes/Index', [
            'cohortes' => $cohortes,
            'levels' => $levels,
            'filters' => $request->only('search', 'afi_level_id'),
        ]);
    }

    public function create()
    {
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Cohortes/Create', [
            'levels' => $levels,
            'personas' => $personas,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'fecha_inicio' => 'required|date',
            'activa' => 'nullable|boolean',
            'profesor_id' => 'nullable|integer|exists:personas,id',
            'seccion' => 'nullable|string|max:10',
        ]);

        $validated['activa'] = $validated['activa'] ?? true;

        Cohorte::create($validated);

        return redirect()->route('gestor.cohortes.index')
            ->with('success', 'Cohorte creada correctamente.');
    }

    public function show(Cohorte $cohorte)
    {
        $cohorte->load([
            'level',
            'profesor',
            'estudiantes.persona',
            'estudiantes.mentor',
        ]);

        return Inertia::render('Gestor/Afi/Cohortes/Show', [
            'cohorte' => $cohorte,
        ]);
    }

    public function edit(Cohorte $cohorte)
    {
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Cohortes/Edit', [
            'cohorte' => $cohorte,
            'levels' => $levels,
            'personas' => $personas,
        ]);
    }

    public function update(Request $request, Cohorte $cohorte)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'fecha_inicio' => 'required|date',
            'activa' => 'required|boolean',
            'profesor_id' => 'nullable|integer|exists:personas,id',
            'seccion' => 'nullable|string|max:10',
        ]);

        $cohorte->update($validated);

        return redirect()->route('gestor.cohortes.index')
            ->with('success', 'Cohorte actualizada correctamente.');
    }

    public function destroy(Cohorte $cohorte)
    {
        if ($cohorte->estudiantes()->exists()) {
            return back()->withErrors([
                'cohorte' => 'No se puede eliminar la cohorte porque tiene estudiantes inscritos. Desactívela en su lugar.',
            ]);
        }

        $cohorte->delete();

        return redirect()->route('gestor.cohortes.index')
            ->with('success', 'Cohorte eliminada correctamente.');
    }
}
