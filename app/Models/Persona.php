<?php

namespace App\Models;

use App\Models\AfiStudent;
use App\Models\Cohorte;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasHistory;

class Persona extends Model
{
    use HasFactory, HasHistory;

    protected $fillable = [
        'nombres',
        'apellidos',
        'email',
        'telefono',
        'profesion',
        'pastor_id',
        'cargo',
        'bautismo_agua',
        'fecha_bautismo_agua',
        'bautismo_espiritu',
        'se_congrega',
        'dates_milestone',
        'meta',
    ];

    protected $casts = [
        'bautismo_agua' => 'boolean',
        'fecha_bautismo_agua' => 'date',
        'bautismo_espiritu' => 'boolean',
        'se_congrega' => 'boolean',
        'dates_milestone' => 'boolean',
        'meta' => 'array',
    ];

    public function pastor()
    {
        return $this->belongsTo(Persona::class, 'pastor_id');
    }

    public function discipulos()
    {
        return $this->hasMany(Persona::class, 'pastor_id');
    }

    public function user()
    {
        return $this->hasOne(User::class, 'persona_id');
    }

    public function familias()
    {
        return $this->belongsToMany(Familia::class, 'familia_persona')
            ->withPivot('rol')
            ->withTimestamps();
    }

    public function ministeriosComoLider()
    {
        return $this->hasMany(Ministerio::class, 'lider_id');
    }

    public function ministeriosComoServidor()
    {
        return $this->belongsToMany(Ministerio::class, 'ministerio_persona')
            ->withPivot('rol', 'leaved_at')
            ->withTimestamps();
    }

    public function ministeriosActivos()
    {
        return $this->belongsToMany(Ministerio::class, 'ministerio_persona')
            ->withPivot('rol', 'leaved_at')
            ->wherePivotNull('leaved_at')
            ->withTimestamps();
    }

    public function historiales()
    {
        return $this->hasMany(Historial::class, 'persona_id');
    }

    public function historialDiscipulado(): HasMany
    {
        return $this->hasMany(DiscipuladoHistorial::class, 'persona_id');
    }

    public function afiInscripciones(): HasMany
    {
        return $this->hasMany(AfiStudent::class, 'persona_id');
    }

    public function cohortesProfesor(): HasMany
    {
        return $this->hasMany(Cohorte::class, 'profesor_id');
    }

    public function getNombreCompletoAttribute()
    {
        return "{$this->nombres} {$this->apellidos}";
    }
}
