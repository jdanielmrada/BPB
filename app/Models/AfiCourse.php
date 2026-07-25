<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AfiCourse extends Model
{
    use HasFactory;

    protected $table = 'afi_courses';

    protected $fillable = [
        'afi_level_id',
        'requiere_nivel_id',
        'profesor_id',
        'name_es',
        'name_en',
        'summary_es',
        'summary_en',
        'order',
        'duration_hours',
    ];

    protected $casts = [
        'order' => 'integer',
        'duration_hours' => 'integer',
    ];

    public function level(): BelongsTo
    {
        return $this->belongsTo(AfiLevel::class, 'afi_level_id');
    }

    public function profesor(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'profesor_id');
    }

    public function requiereNivel(): BelongsTo
    {
        return $this->belongsTo(AfiLevel::class, 'requiere_nivel_id');
    }

    /**
     * Editions (runnable instances) of this course. Used by the
     * cursos index to count editions per course and by the
     * destroy action to refuse deletion of a course that still
     * has editions attached.
     */
    public function ediciones(): HasMany
    {
        return $this->hasMany(CursoEdicion::class, 'afi_course_id');
    }

    public function name(string $locale): string
    {
        return $locale === 'en' ? $this->name_en : $this->name_es;
    }

    public function summary(string $locale): string
    {
        return $locale === 'en' ? $this->summary_en : $this->summary_es;
    }
}
