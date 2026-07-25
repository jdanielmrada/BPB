<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AfiStudentController extends Controller
{
    public function index(Request $request)
    {
        $query = AfiStudent::query()
            ->with(['persona', 'cohorte.level', 'cohorte.profesor', 'mentor']);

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
        // Per AFI v2: personas are now searched server-side via the
        // /gestor/personas/search endpoint; we no longer preload the full
        // directorio client-side. The mentor is auto-assigned from the
        // selected cohorte's profesor_id, so we no longer expose a mentor
        // selector either.
        $cohortes = Cohorte::where('activa', true)
            ->with('profesor:id,nombres,apellidos', 'level:id,name_es')
            ->orderBy('nombre')
            ->select('id', 'nombre', 'afi_level_id', 'profesor_id')
            ->get();
        $levels = AfiLevel::orderBy('order')
            ->select('id', 'name_es')
            ->get();

        return Inertia::render('Gestor/Afi/AfiEstudiantes/Create', [
            'cohortes' => $cohortes,
            'levels' => $levels,
        ]);
    }

    /**
     * Mass-enroll one or more personas into a cohorte in a single request.
     * - Wrapped in DB::transaction for atomicity.
     * - Duplicate (persona_id, cohorte_id) pairs are silently skipped
     *   instead of failing the whole batch.
     * - mentor_id is auto-assigned from cohorte.profesor_id.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'persona_ids' => 'required|array|min:1',
            'persona_ids.*' => 'integer|exists:personas,id',
            'cohorte_id' => 'required|integer|exists:cohortes,id',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'joined_at' => 'required|date',
            'is_premium' => 'boolean',
            'is_featured' => 'boolean',
            'photo_path' => 'nullable|string|max:500',
            'testimony_es' => 'nullable|string|max:1000',
            'testimony_en' => 'nullable|string|max:1000',
        ]);

        $cohorte = Cohorte::findOrFail($validated['cohorte_id']);
        $personaIds = array_values(array_unique(array_map('intval', $validated['persona_ids'])));

        $created = 0;
        $skipped = 0;

        DB::transaction(function () use ($personaIds, $cohorte, $validated, &$created, &$skipped) {
            foreach ($personaIds as $personaId) {
                // Skip duplicates via the unique (persona_id, cohorte_id) constraint
                // by catching the QueryException. This keeps the batch atomic —
                // a real validation error still rolls everything back.
                $exists = AfiStudent::where('persona_id', $personaId)
                    ->where('cohorte_id', $cohorte->id)
                    ->exists();
                if ($exists) {
                    $skipped++;
                    continue;
                }

                AfiStudent::create([
                    'persona_id' => $personaId,
                    'cohorte_id' => $cohorte->id,
                    'afi_level_id' => $validated['afi_level_id'],
                    'mentor_id' => $cohorte->profesor_id, // auto-assigned from cohorte
                    'joined_at' => $validated['joined_at'],
                ]);
                $created++;
            }
        });

        $msg = "Inscripción masiva: {$created} estudiante" . ($created === 1 ? '' : 's') . " inscrito" . ($created === 1 ? '' : 's');
        if ($skipped > 0) {
            $msg .= ", {$skipped} ya estaba" . ($skipped === 1 ? '' : 'n') . " inscrito" . ($skipped === 1 ? '' : 's');
        }
        $msg .= '.';

        return redirect()->route('gestor.afi-estudiantes.index')
            ->with('success', $msg);
    }

    public function update(Request $request, AfiStudent $afiEstudiante)
    {
        $validated = $request->validate([
            'persona_id' => 'required|integer|exists:personas,id',
            'cohorte_id' => 'required|integer|exists:cohortes,id',
            'afi_level_id' => 'required|integer|exists:afi_levels,id',
            'joined_at' => 'required|date',
            'is_premium' => 'boolean',
            'is_featured' => 'boolean',
            'photo_path' => 'nullable|string|max:500',
            'testimony_es' => 'nullable|string|max:1000',
            'testimony_en' => 'nullable|string|max:1000',
        ]);

        // Auto-assign mentor from cohorte.profesor_id.
        $cohorte = Cohorte::findOrFail($validated['cohorte_id']);
        $validated['mentor_id'] = $cohorte->profesor_id;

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
