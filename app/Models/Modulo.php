<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Modulo extends Model
{
    use HasFactory;

    protected $table = 'modulos';

    protected $fillable = [
        'nombre',
        'descripcion',
        'afi_level_id',
        'profesor_id',
        'video_url',
        'imagen_1',
        'imagen_2',
        'youtube_url',
        'instagram_url',
    ];

    /**
     * A módulo belongs to exactly one AFI level. The level defines which
     * cohortes and students the módulo can be evaluated against.
     */
    public function level(): BelongsTo
    {
        return $this->belongsTo(AfiLevel::class, 'afi_level_id');
    }

    public function profesor(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'profesor_id');
    }

    /**
     * Projects evaluated under this módulo. Used by the modulos index to
     * refuse deletion of a módulo that has any proyectos attached.
     */
    public function proyectos(): HasMany
    {
        return $this->hasMany(Proyecto::class, 'modulo_id');
    }
}
