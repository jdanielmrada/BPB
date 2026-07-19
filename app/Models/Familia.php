<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\HasHistory;

class Familia extends Model
{
    use HasHistory;

    protected $fillable = ['nombre', 'direccion', 'telefono', 'notas'];

    public function personas()
    {
        return $this->belongsToMany(Persona::class, 'familia_persona')
            ->withPivot('rol')
            ->withTimestamps();
    }
}
