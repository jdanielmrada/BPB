<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiCourse as Curso;
use App\Models\CargosMentores;
use App\Models\CursoEdicion;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Nested CRUD for editions of an AFI course. Lives under
 * /cursos/{curso}/ediciones so the parent course is always part
 * of the URL — editions have no meaning outside a course.
 *
 * The route param is named `{curso}` and resolves to the `Curso`
 * alias of `AfiCourse` via Laravel's route model binding.
 */
class CursoEdicionController extends Controller
{
    public function create(Curso $curso)
    {
        $cargos = CargosMentores::where('es_profesor', true)->pluck('cargo');
        $profesores = Persona::whereIn('cargo', $cargos)
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Cursos/Ediciones/Create', [
            'curso' => $curso,
            'profesores' => $profesores,
        ]);
    }

    public function store(Request $request, Curso $curso)
    {
        $validated = $request->validate([
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'nullable|date|after_or_equal:fecha_inicio',
            'profesor_id' => 'required|integer|exists:personas,id',
            'ubicacion' => 'nullable|string|max:255',
            'capacidad_maxima' => 'nullable|integer|min:1',
            'estado' => 'required|in:activo,inactivo',
        ]);

        $curso->ediciones()->create($validated);

        return redirect()->route('gestor.cursos.show', $curso)
            ->with('success', 'Edición creada correctamente.');
    }

    public function edit(Curso $curso, CursoEdicion $edicion)
    {
        $cargos = CargosMentores::where('es_profesor', true)->pluck('cargo');
        $profesores = Persona::whereIn('cargo', $cargos)
            ->orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();

        return Inertia::render('Gestor/Afi/Cursos/Ediciones/Edit', [
            'curso' => $curso,
            'edicion' => $edicion,
            'profesores' => $profesores,
        ]);
    }

    public function update(Request $request, Curso $curso, CursoEdicion $edicion)
    {
        $validated = $request->validate([
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'nullable|date|after_or_equal:fecha_inicio',
            'profesor_id' => 'required|integer|exists:personas,id',
            'ubicacion' => 'nullable|string|max:255',
            'capacidad_maxima' => 'nullable|integer|min:1',
            'estado' => 'required|in:activo,inactivo',
        ]);

        $edicion->update($validated);

        return redirect()->route('gestor.cursos.show', $curso)
            ->with('success', 'Edición actualizada correctamente.');
    }

    public function destroy(Curso $curso, CursoEdicion $edicion)
    {
        if ($edicion->estudiantes()->exists()) {
            return back()->withErrors([
                'edicion' => 'No se puede eliminar la edición porque tiene estudiantes inscritos.',
            ]);
        }

        $edicion->delete();

        return redirect()->route('gestor.cursos.show', $curso)
            ->with('success', 'Edición eliminada correctamente.');
    }
}
