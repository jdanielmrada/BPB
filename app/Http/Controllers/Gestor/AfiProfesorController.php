<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiCourse;
use App\Models\Cohorte;
use App\Models\CursoEdicion;
use App\Models\Modulo;
use App\Models\Persona;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AfiProfesorController extends Controller
{
    public function index()
    {
        $profesorIds = collect();

        $profesorIds = $profesorIds->merge(
            Cohorte::whereNotNull('profesor_id')->pluck('profesor_id')
        );

        $profesorIds = $profesorIds->merge(
            Modulo::whereNotNull('profesor_id')->pluck('profesor_id')
        );

        $profesorIds = $profesorIds->merge(
            AfiCourse::whereNotNull('profesor_id')->pluck('profesor_id')
        );

        $profesorIds = $profesorIds->merge(
            CursoEdicion::whereNotNull('profesor_id')->pluck('profesor_id')
        );

        $profesorIds = $profesorIds->unique()->values();

        $profesores = Persona::whereIn('id', $profesorIds)
            ->orderBy('nombres')
            ->get()
            ->map(function ($persona) {
                return [
                    'id' => $persona->id,
                    'nombres' => $persona->nombres,
                    'apellidos' => $persona->apellidos,
                    'cargo' => $persona->cargo,
                    'email' => $persona->email,
                    'telefono' => $persona->telefono,
                    'cohortes' => Cohorte::where('profesor_id', $persona->id)
                        ->with('level')
                        ->orderByDesc('fecha_inicio')
                        ->get()
                        ->map(fn($c) => [
                            'id' => $c->id,
                            'nombre' => $c->nombre,
                            'nivel' => $c->level?->name_es,
                            'seccion' => $c->seccion,
                            'activa' => $c->activa,
                            'estudiantes_count' => $c->estudiantes()->count(),
                        ]),
                    'modulos' => Modulo::where('profesor_id', $persona->id)
                        ->with('level')
                        ->get()
                        ->map(fn($m) => [
                            'id' => $m->id,
                            'nombre' => $m->nombre,
                            'nivel' => $m->level?->name_es,
                        ]),
                    'cursos' => AfiCourse::where('profesor_id', $persona->id)
                        ->with('level')
                        ->get()
                        ->map(fn($c) => [
                            'id' => $c->id,
                            'nombre' => $c->name_es,
                            'nivel' => $c->level?->name_es,
                            'ediciones_count' => $c->ediciones()->count(),
                        ]),
                    'ediciones' => CursoEdicion::where('profesor_id', $persona->id)
                        ->with('curso.level')
                        ->get()
                        ->map(fn($e) => [
                            'id' => $e->id,
                            'curso' => $e->curso?->name_es,
                            'nivel' => $e->curso?->level?->name_es,
                            'fecha_inicio' => $e->fecha_inicio?->toDateString(),
                            'estado' => $e->estado,
                        ]),
                ];
            });

        return Inertia::render('Gestor/Afi/Profesores', [
            'profesores' => $profesores,
        ]);
    }

    public function cargos()
    {
        $cargos = \App\Models\CargosMentores::select('id', 'cargo', 'es_profesor')
            ->orderBy('cargo')
            ->get();

        return response()->json(['cargos' => $cargos]);
    }

    public function toggleCargo(Request $request)
    {
        $validated = $request->validate([
            'cargo' => 'required|string|exists:cargos_mentores,cargo',
            'es_profesor' => 'required|boolean',
        ]);

        \App\Models\CargosMentores::where('cargo', $validated['cargo'])
            ->update(['es_profesor' => $validated['es_profesor']]);

        return response()->json(['ok' => true]);
    }
}
