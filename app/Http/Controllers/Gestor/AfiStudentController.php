<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AfiStudentController extends Controller
{
    public function index(Request $request)
    {
        $query = AfiStudent::query()
            ->with(['persona', 'cohorte.level', 'mentor']);

        if ($request->filled('cohorte_id')) {
            $query->where('cohorte_id', (int) $request->input('cohorte_id'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->whereHas('persona', function ($q) use ($search) {
                $q->where('nombres', 'like', "%{$search}%")
                  ->orWhere('apellidos', 'like', "%{$search}%");
            });
        }

        $estudiantes = $query->orderBy('id', 'desc')
            ->paginate(10)
            ->withQueryString();

        $cohortes = Cohorte::orderBy('nombre')
            ->select('id', 'nombre')
            ->get();

        return Inertia::render('Gestor/Afi/AfiEstudiantes/Index', [
            'estudiantes' => $estudiantes,
            'cohortes' => $cohortes,
            'filters' => $request->only('search', 'cohorte_id'),
        ]);
    }

    public function create()
    {
        $personas = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();
        $cohortes = Cohorte::where('activa', true)
            ->orderBy('nombre')
            ->select('id', 'nombre', 'afi_level_id')
            ->get();
        $mentores = Persona::orderBy('nombres')
            ->select('id', 'nombres', 'apellidos')
            ->get();
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es')
            ->get();

        return Inertia::render('Gestor/Afi/AfiEstudiantes/Create', [
            'personas' => $personas,
            'cohortes' => $cohortes,
            'mentores' => $mentores,
            'levels' => $levels,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'persona_id' => 'required|integer|exists:personas,id',
            'cohorte_id' => 'required|integer|exists:cohortes,id',
            'mentor_id' => 'nullable|integer|exists:personas,id',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'joined_at' => 'required|date',
        ]);

        // Prevent duplicate enrollment in same cohorte.
        $exists = AfiStudent::where('persona_id', $validated['persona_id'])
            ->where('cohorte_id', $validated['cohorte_id'])
            ->exists();
        if ($exists) {
            return back()->withErrors([
                'persona_id' => 'Esta persona ya está inscrita en la cohorte seleccionada.',
            ])->withInput();
        }

        AfiStudent::create($validated);

        return redirect()->route('gestor.afi-estudiantes.index')
            ->with('success', 'Estudiante inscrito correctamente.');
    }

    public function update(Request $request, AfiStudent $afiEstudiante)
    {
        $validated = $request->validate([
            'persona_id' => 'required|integer|exists:personas,id',
            'cohorte_id' => 'required|integer|exists:cohortes,id',
            'mentor_id' => 'nullable|integer|exists:personas,id',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'joined_at' => 'required|date',
        ]);

        // Prevent duplicate enrollment in same cohorte (excluding self).
        $exists = AfiStudent::where('persona_id', $validated['persona_id'])
            ->where('cohorte_id', $validated['cohorte_id'])
            ->where('id', '!=', $afiEstudiante->id)
            ->exists();
        if ($exists) {
            return back()->withErrors([
                'persona_id' => 'Esta persona ya está inscrita en la cohorte seleccionada.',
            ])->withInput();
        }

        $afiEstudiante->update($validated);

        return redirect()->route('gestor.afi-estudiantes.index')
            ->with('success', 'Inscripción actualizada correctamente.');
    }

    public function destroy(AfiStudent $afiEstudiante)
    {
        $afiEstudiante->delete();

        return redirect()->route('gestor.afi-estudiantes.index')
            ->with('success', 'Estudiante desinscrito correctamente.');
    }
}
