<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AfiStudent extends Model
{
    use HasFactory;

    protected $table = 'afi_students';

    protected $fillable = [
        'persona_id',
        'afi_level_id',
        'cohorte_id',
        'mentor_id',
        'photo_path',
        'joined_at',
        'testimony_es',
        'testimony_en',
        'is_featured',
        'is_premium',
    ];

    protected $casts = [
        'joined_at' => 'date',
        'is_featured' => 'boolean',
        'is_premium' => 'boolean',
    ];

    protected $appends = ['full_name'];

    public function getFullNameAttribute(): string
    {
        return $this->persona?->nombre_completo ?? $this->persona?->nombres . ' ' . $this->persona?->apellidos ?? 'Sin nombre';
    }

    public function level(): BelongsTo
    {
        return $this->belongsTo(AfiLevel::class, 'afi_level_id');
    }

    public function persona(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'persona_id');
    }

    public function cohorte(): BelongsTo
    {
        return $this->belongsTo(Cohorte::class, 'cohorte_id');
    }

    public function mentor(): BelongsTo
    {
        return $this->belongsTo(Persona::class, 'mentor_id');
    }

    public function proyectos(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Proyecto::class, 'afi_student_id');
    }

    public function testimony(string $locale): ?string
    {
        return $locale === 'en' ? $this->testimony_en : $this->testimony_es;
    }
}
