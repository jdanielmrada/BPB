<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pivot model for `curso_edicion_estudiante`. Exists so callers can
 * use Eloquent APIs (e.g. `firstOrCreate`) to manage enrollments
 * without hand-writing pivot queries.
 *
 * The underlying table has a unique constraint on
 * (curso_edicion_id, persona_id) — duplicate enrollments throw
 * QueryException at the DB layer, which is intentional.
 */
class CursoEdicionEstudiante extends Model
{
    use HasFactory;

    protected $table = 'curso_edicion_estudiante';

    protected $fillable = [
        'persona_id',
        'curso_edicion_id',
    ];

    public function persona(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'persona_id');
    }

    public function edicion(): BelongsTo
    {
        return $this->belongsTo(CursoEdicion::class, 'curso_edicion_id');
    }
}
