<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiCourse;
use App\Models\AfiLevel;
use App\Models\CargosMentores;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * CRUD for AFI courses. Mirrors ModuloController:
 *   - index() paginates, searches by name_es/name_en, filters by afi_level_id,
 *     and eager-loads `ediciones_count` for the row count column.
 *   - destroy() refuses to delete a course that still has ediciones attached
 *     so coordinators can't lose enrollment history by accident.
 */
class CursoController extends Controller
{
    public function index(Request $request)
    {
        $query = AfiCourse::query()
            ->with('level')
            ->with('profesor')
            ->withCount('ediciones');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name_es', 'like', "%{$search}%")
                    ->orWhere('name_en', 'like', "%{$search}%");
            });
        }

        if ($request->filled('afi_level_id')) {
            $levelId = $request->input('afi_level_id');
            if ($levelId === '0' || $levelId === 0) {
                $query->whereNull('afi_level_id');
            } else {
                $query->where('afi_level_id', (int) $levelId);
            }
        }

        $cursos = $query->orderBy('order')
            ->orderBy('name_es')
            ->paginate(10)
            ->withQueryString();

        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();

        return Inertia::render('Gestor/Afi/Cursos/Index', [
            'cursos' => $cursos,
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

        return Inertia::render('Gestor/Afi/Cursos/Create', [
            'levels' => $levels,
            'profesores' => $profesores,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'summary_es' => 'nullable|string',
            'summary_en' => 'nullable|string',
            'order' => 'nullable|integer|min:0',
            'duration_hours' => 'nullable|integer|min:1',
            'afi_level_id' => 'nullable|integer|exists:afi_levels,id',
            'requiere_nivel_id' => 'nullable|integer|exists:afi_levels,id',
            'profesor_id' => 'nullable|integer|exists:personas,id',
        ]);

        AfiCourse::create($validated);

        return redirect()->route('gestor.cursos.index')
            ->with('success', 'Curso creado correctamente.');
    }

    public function show(AfiCourse $curso)
    {
        $curso->load([
            'level',
            'profesor',
            'requiereNivel',
            'ediciones.profesor',
        ]);
        $curso->ediciones->loadCount('estudiantes');

        return Inertia::render('Gestor/Afi/Cursos/Show', [
            'curso' => $curso,
        ]);
    }

    public function edit(AfiCourse $curso)
    {
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es', 'name_en')
            ->get();

        $profesores = Persona::whereIn('cargo', CargosMentores::where('es_profesor', true)->pluck('cargo'))
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Cursos/Edit', [
            'curso' => $curso,
            'levels' => $levels,
            'profesores' => $profesores,
        ]);
    }

    public function update(Request $request, AfiCourse $curso)
    {
        $validated = $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'summary_es' => 'nullable|string',
            'summary_en' => 'nullable|string',
            'order' => 'nullable|integer|min:0',
            'duration_hours' => 'nullable|integer|min:1',
            'afi_level_id' => 'nullable|integer|exists:afi_levels,id',
            'requiere_nivel_id' => 'nullable|integer|exists:afi_levels,id',
            'profesor_id' => 'nullable|integer|exists:personas,id',
        ]);

        $curso->update($validated);

        return redirect()->route('gestor.cursos.index')
            ->with('success', 'Curso actualizado correctamente.');
    }

    public function destroy(AfiCourse $curso)
    {
        if ($curso->ediciones()->exists()) {
            return back()->withErrors([
                'curso' => 'No se puede eliminar el curso porque tiene ediciones asociadas.',
            ]);
        }

        $curso->delete();

        return redirect()->route('gestor.cursos.index')
            ->with('success', 'Curso eliminado correctamente.');
    }
}
