<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasHistory;

class Cohorte extends Model
{
    use HasHistory;

    protected $fillable = [
        'nombre',
        'afi_level_id',
        'fecha_inicio',
        'activa',
        'profesor_id',
        'seccion',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'activa' => 'boolean',
    ];

    public function level()
    {
        return $this->belongsTo(AfiLevel::class, 'afi_level_id');
    }

    /**
     * Lead teacher for the cohorte. Auto-assigned to AfiStudent.mentor_id
     * when new students enroll in this cohorte.
     */
    public function profesor()
    {
        return $this->belongsTo(Persona::class, 'profesor_id');
    }

    public function estudiantes()
    {
        return $this->hasMany(AfiStudent::class, 'cohorte_id');
    }

    public function proyectos()
    {
        return $this->hasManyThrough(Proyecto::class, AfiStudent::class, 'cohorte_id', 'afi_student_id');
    }
}
