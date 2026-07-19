<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CursoEdicion extends Model
{
    use HasFactory;

    protected $table = 'curso_ediciones';

    protected $fillable = [
        'afi_course_id',
        'profesor_id',
        'fecha_inicio',
        'fecha_fin',
        'ubicacion',
        'estado',
        'capacidad_maxima',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
        'capacidad_maxima' => 'integer',
    ];

    /**
     * The parent course this edition belongs to.
     */
    public function curso(): BelongsTo
    {
        return $this->belongsTo(AfiCourse::class, 'afi_course_id');
    }

    /**
     * The professor leading this edition. UI filters to `cargos_mentores`
     * (Pastor / Líder) but the column accepts any persona.
     */
    public function profesor(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'profesor_id');
    }

    /**
     * Students enrolled in this edition via the
     * `curso_edicion_estudiante` pivot.
     */
    public function estudiantes(): BelongsToMany
    {
        return $this->belongsToMany(Persona::class, 'curso_edicion_estudiante')
            ->withTimestamps();
    }
}
