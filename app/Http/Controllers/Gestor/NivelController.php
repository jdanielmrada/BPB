<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NivelController extends Controller
{
    public function index(Request $request)
    {
        $query = AfiLevel::query()
            ->withCount(['cohortes', 'modulos']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name_es', 'like', "%{$search}%")
                  ->orWhere('name_en', 'like', "%{$search}%");
            });
        }

        $niveles = $query->orderBy('order')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Gestor/Afi/Niveles/Index', [
            'niveles' => $niveles,
            'filters' => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('Gestor/Afi/Niveles/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:afi_levels,slug',
            'order' => 'required|integer|min:0',
            'color_token' => 'required|in:green,yellow,black',
            'icon_name' => 'required|string|max:255',
            'tagline_es' => 'required|string|max:255',
            'tagline_en' => 'required|string|max:255',
            'description_es' => 'required|string',
            'description_en' => 'required|string',
            'objectives_es' => 'nullable|string',
            'objectives_en' => 'nullable|string',
            'duration_weeks' => 'nullable|integer|min:1',
        ]);

        AfiLevel::create($validated);

        return redirect()->route('gestor.niveles.index')
            ->with('success', 'Nivel creado correctamente.');
    }

    public function edit(AfiLevel $nivel)
    {
        return Inertia::render('Gestor/Afi/Niveles/Edit', [
            'nivel' => $nivel,
        ]);
    }

    public function update(Request $request, AfiLevel $nivel)
    {
        $validated = $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:afi_levels,slug,' . $nivel->id,
            'order' => 'required|integer|min:0',
            'color_token' => 'required|in:green,yellow,black',
            'icon_name' => 'required|string|max:255',
            'tagline_es' => 'required|string|max:255',
            'tagline_en' => 'required|string|max:255',
            'description_es' => 'required|string',
            'description_en' => 'required|string',
            'objectives_es' => 'nullable|string',
            'objectives_en' => 'nullable|string',
            'duration_weeks' => 'nullable|integer|min:1',
        ]);

        $nivel->update($validated);

        return redirect()->route('gestor.niveles.index')
            ->with('success', 'Nivel actualizado correctamente.');
    }

    public function destroy(AfiLevel $nivel)
    {
        if ($nivel->cohortes()->exists()) {
            return back()->withErrors([
                'nivel' => 'No se puede eliminar el nivel porque tiene cohortes asociadas. Desactívelas en su lugar.',
            ]);
        }

        if ($nivel->modulos()->exists()) {
            return back()->withErrors([
                'nivel' => 'No se puede eliminar el nivel porque tiene módulos asociados. Elimínelos en su lugar.',
            ]);
        }

        $nivel->delete();

        return redirect()->route('gestor.niveles.index')
            ->with('success', 'Nivel eliminado correctamente.');
    }
}
