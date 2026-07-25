<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Traits\HasHistory;

class Ministerio extends Model
{
    use HasHistory;

    protected $fillable = ['nombre', 'descripcion', 'lider_id'];

    public function lider()
    {
        return $this->belongsTo(Persona::class, 'lider_id');
    }

    public function servidores()
    {
        return $this->belongsToMany(Persona::class, 'ministerio_persona')
            ->withPivot('rol', 'leaved_at')
            ->withTimestamps();
    }

    public function servidoresActivos()
    {
        return $this->belongsToMany(Persona::class, 'ministerio_persona')
            ->withPivot('rol', 'leaved_at')
            ->wherePivotNull('leaved_at')
            ->withTimestamps();
    }

    public function eventos(): BelongsToMany
    {
        return $this->belongsToMany(Event::class, 'event_ministerio')
            ->withTimestamps();
    }
}
