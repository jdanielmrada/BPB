<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\AfiCourse as Curso;
use App\Models\CursoEdicion;
use App\Models\Persona;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Manages the `curso_edicion_estudiante` pivot: batch enroll a set
 * of personas into an edition, or detach a single one. Kept out of
 * CursoEdicionController because enrollment is its own workflow
 * (batch insert, duplicate skip, counters) — folding it into the
 * CRUD controller would muddy the responsibilities.
 *
 * The pivot has a unique (curso_edicion_id, persona_id) constraint,
 * so we pre-check before attach() to avoid blowing up the request
 * on a duplicate key error.
 */
class CursoEdicionEstudianteController extends Controller
{
    public function enroll(Request $request, Curso $curso, CursoEdicion $edicion)
    {
        $validated = $request->validate([
            'persona_ids' => 'required|array|min:1',
            'persona_ids.*' => 'integer|exists:personas,id',
        ]);

        $personaIds = array_values(array_unique(array_map('intval', $validated['persona_ids'])));

        $enrolled = 0;
        $skipped = 0;

        DB::transaction(function () use ($edicion, $personaIds, &$enrolled, &$skipped) {
            foreach ($personaIds as $personaId) {
                $already = $edicion->estudiantes()
                    ->where('persona_id', $personaId)
                    ->exists();

                if ($already) {
                    $skipped++;
                    continue;
                }

                $edicion->estudiantes()->attach($personaId);
                $enrolled++;
            }
        });

        $msg = "Inscripción: {$enrolled} estudiante" . ($enrolled === 1 ? '' : 's') . " inscrito" . ($enrolled === 1 ? '' : 's');
        if ($skipped > 0) {
            $msg .= ", {$skipped} ya estaba" . ($skipped === 1 ? '' : 'n') . " inscrito" . ($skipped === 1 ? '' : 's');
        }
        $msg .= '.';

        return back()->with('success', $msg);
    }

    public function unenroll(Curso $curso, CursoEdicion $edicion, Persona $persona)
    {
        $edicion->estudiantes()->detach($persona->id);

        return back()->with('success', 'Estudiante desinscrito correctamente.');
    }
}
