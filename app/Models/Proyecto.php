<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasHistory;

class Proyecto extends Model
{
    use HasHistory;

    protected $fillable = [
        'persona_id',
        'afi_student_id',
        'modulo_id',
        'url_archivo',
        'calificacion',
        'estado',
        'retroalimentacion',
    ];

    protected $casts = [
        'calificacion' => 'integer',
        'estado' => 'string',
    ];

    public function estudiante()
    {
        return $this->belongsTo(Persona::class, 'persona_id');
    }

    public function afiStudent()
    {
        return $this->belongsTo(AfiStudent::class, 'afi_student_id');
    }

    /**
     * The subject under which the project was evaluated. The módulo determines
     * which cohorte/student chain was used at evaluation time.
     */
    public function modulo()
    {
        return $this->belongsTo(Modulo::class, 'modulo_id');
    }
}
