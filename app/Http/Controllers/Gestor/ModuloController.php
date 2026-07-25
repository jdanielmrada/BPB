<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use App\Models\CargosMentores;
use App\Models\Modulo;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModuloController extends Controller
{
    public function index(Request $request)
    {
        $query = Modulo::query()
            ->with('level')
            ->with('profesor')
            ->withCount('proyectos');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('nombre', 'like', "%{$search}%");
        }

        if ($request->filled('afi_level_id')) {
            $query->where('afi_level_id', (int) $request->input('afi_level_id'));
        }

        $modulos = $query->orderBy('afi_level_id')
            ->orderBy('nombre')
            ->paginate(20)
            ->withQueryString();

        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en', 'order')
            ->get();

        return Inertia::render('Gestor/Afi/Modulos/Index', [
            'modulos' => $modulos,
            'levels' => $levels,
            'filters' => $request->only('search', 'afi_level_id'),
        ]);
    }

    public function create()
    {
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();

        $profesores = Persona::whereIn('cargo', CargosMentores::where('es_profesor', true)->pluck('cargo'))
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Modulos/Create', [
            'levels' => $levels,
            'profesores' => $profesores,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'profesor_id' => 'nullable|integer|exists:personas,id',
            'video_url' => 'nullable|url|max:500',
            'imagen_1' => 'nullable|string|max:500',
            'imagen_2' => 'nullable|string|max:500',
            'youtube_url' => 'nullable|url|max:500',
            'instagram_url' => 'nullable|url|max:500',
        ]);

        Modulo::create($validated);

        return redirect()->route('gestor.modulos.index')
            ->with('success', 'Módulo creado correctamente.');
    }

    public function edit(Modulo $modulo)
    {
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();

        $profesores = Persona::whereIn('cargo', CargosMentores::where('es_profesor', true)->pluck('cargo'))
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Modulos/Edit', [
            'modulo' => $modulo,
            'levels' => $levels,
            'profesores' => $profesores,
        ]);
    }

    public function update(Request $request, Modulo $modulo)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'profesor_id' => 'nullable|integer|exists:personas,id',
            'video_url' => 'nullable|url|max:500',
            'imagen_1' => 'nullable|string|max:500',
            'imagen_2' => 'nullable|string|max:500',
            'youtube_url' => 'nullable|url|max:500',
            'instagram_url' => 'nullable|url|max:500',
        ]);

        $modulo->update($validated);

        return redirect()->route('gestor.modulos.index')
            ->with('success', 'Módulo actualizado correctamente.');
    }

    public function destroy(Modulo $modulo)
    {
        if ($modulo->proyectos()->exists()) {
            return back()->withErrors([
                'modulo' => 'No se puede eliminar el módulo porque tiene proyectos asociados.',
            ]);
        }

        $modulo->delete();

        return redirect()->route('gestor.modulos.index')
            ->with('success', 'Módulo eliminado correctamente.');
    }
}
