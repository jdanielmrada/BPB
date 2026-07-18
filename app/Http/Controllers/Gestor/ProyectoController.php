<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Modulo;
use App\Models\Proyecto;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProyectoController extends Controller
{
    public function index(Request $request)
    {
        $query = Proyecto::query()
            ->with(['afiStudent.persona', 'afiStudent.cohorte', 'modulo.level']);

        if ($request->filled('cohorte_id')) {
            $query->whereHas('afiStudent', function ($q) use ($request) {
                $q->where('cohorte_id', (int) $request->input('cohorte_id'));
            });
        }

        if ($request->filled('afi_student_id')) {
            $query->where('afi_student_id', (int) $request->input('afi_student_id'));
        }

        if ($request->filled('modulo_id')) {
            $query->where('modulo_id', (int) $request->input('modulo_id'));
        }

        if ($request->filled('estado')) {
            $query->where('estado', $request->input('estado'));
        }

        $proyectos = $query->orderBy('id', 'desc')
            ->paginate(10)
            ->withQueryString();

        $cohortes = Cohorte::orderBy('nombre')
            ->select('id', 'nombre')
            ->get();
        $modulos = Modulo::orderBy('nombre')
            ->select('id', 'nombre', 'afi_level_id')
            ->with('level:id,name_es')
            ->get();

        return Inertia::render('Gestor/Afi/Proyectos/Index', [
            'proyectos' => $proyectos,
            'cohortes' => $cohortes,
            'modulos' => $modulos,
            'filters' => $request->only('search', 'cohorte_id', 'afi_student_id', 'modulo_id', 'estado'),
        ]);
    }

    /**
     * The create form is a 3-step cascade: módulo -> cohorte -> student.
     * When `modulo_id` is provided as a query param, cohortes are filtered
     * to only those whose afi_level_id matches the módulo's parent level.
     */
    public function create(Request $request)
    {
        $moduloId = $request->filled('modulo_id') ? (int) $request->input('modulo_id') : null;
        $cohorteId = $request->filled('cohorte_id') ? (int) $request->input('cohorte_id') : null;

        $modulo = $moduloId ? Modulo::with('level')->find($moduloId) : null;

        // Cohortes filtered by módulo's level (if a módulo is selected).
        $cohortesQuery = Cohorte::orderBy('nombre')
            ->select('id', 'nombre', 'afi_level_id');
        if ($modulo) {
            $cohortesQuery->where('afi_level_id', $modulo->afi_level_id);
        }
        $cohortes = $cohortesQuery->get();

        // Students filtered by cohorte (if a cohorte is selected).
        $studentsQuery = AfiStudent::with('persona')
            ->orderBy('id', 'desc');
        if ($cohorteId) {
            $studentsQuery->where('cohorte_id', $cohorteId);
        }
        $students = $studentsQuery->get()
            ->map(function ($s) {
                return [
                    'id' => $s->id,
                    'label' => $s->persona
                        ? "{$s->persona->nombres} {$s->persona->apellidos}" . ($s->cohorte ? " ({$s->cohorte->nombre})" : '')
                        : '—',
                ];
            });

        $modulos = Modulo::orderBy('nombre')
            ->select('id', 'nombre', 'afi_level_id')
            ->with('level:id,name_es')
            ->get();

        return Inertia::render('Gestor/Afi/Proyectos/Create', [
            'modulos' => $modulos,
            'cohortes' => $cohortes,
            'students' => $students,
            'modulo_id' => $moduloId,
            'cohorte_id' => $cohorteId,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'afi_student_id' => 'required|integer|exists:afi_students,id',
            'modulo_id' => 'required|integer|exists:modulos,id',
            'calificacion' => 'nullable|integer|min:0|max:100',
            'estado' => ['required', Rule::in(['pendiente', 'aprobado', 'reprobado'])],
            'retroalimentacion' => 'required|string',
            'url_archivo' => 'nullable|url|max:500',
        ]);

        Proyecto::create($validated);

        return redirect()->route('gestor.proyectos.index')
            ->with('success', 'Evaluación registrada correctamente.');
    }

    public function show(Proyecto $proyecto)
    {
        $proyecto->load([
            'afiStudent.persona',
            'afiStudent.cohorte.level',
            'afiStudent.mentor',
            'modulo.level',
        ]);

        return Inertia::render('Gestor/Afi/Proyectos/Show', [
            'proyecto' => $proyecto,
        ]);
    }

    public function edit(Proyecto $proyecto)
    {
        $proyecto->load('afiStudent.persona', 'modulo');

        return Inertia::render('Gestor/Afi/Proyectos/Edit', [
            'proyecto' => $proyecto,
        ]);
    }

    public function update(Request $request, Proyecto $proyecto)
    {
        $validated = $request->validate([
            'calificacion' => 'nullable|integer|min:0|max:100',
            'estado' => ['required', Rule::in(['pendiente', 'aprobado', 'reprobado'])],
            'retroalimentacion' => 'required|string',
            'url_archivo' => 'nullable|url|max:500',
        ]);

        // Estado transition guard: once aprobado or reprobado, MUST NOT return to pendiente.
        if (
            in_array($proyecto->estado, ['aprobado', 'reprobado'], true) &&
            $validated['estado'] === 'pendiente'
        ) {
            return back()->withErrors([
                'estado' => 'No se puede regresar un proyecto aprobado o reprobado a pendiente.',
            ])->withInput();
        }

        $proyecto->update($validated);

        return redirect()->route('gestor.proyectos.index')
            ->with('success', 'Evaluación actualizada correctamente.');
    }
}
