<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DiscipuladoHistorial extends Model
{
    protected $table = 'tutoriado_historial';

    protected $fillable = [
        'persona_id',
        'tutor_anterior_id',
        'tutor_nuevo_id',
        'fecha_cambio',
        'cambiado_por',
        'motivo',
    ];

    protected $casts = [
        'fecha_cambio' => 'datetime',
    ];

    public function persona(): BelongsTo
    {
        return $this->belongsTo(Persona::class);
    }

    public function tutorAnterior(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'tutor_anterior_id');
    }

    public function tutorNuevo(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'tutor_nuevo_id');
    }

    public function cambiadoPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cambiado_por');
    }
}
