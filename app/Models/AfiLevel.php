<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AfiLevel extends Model
{
    use HasFactory;

    protected $table = 'afi_levels';

    protected $fillable = [
        'slug',
        'order',
        'color_token',
        'icon_name',
        'name_es',
        'name_en',
        'tagline_es',
        'tagline_en',
        'description_es',
        'description_en',
        'objectives_es',
        'objectives_en',
        'duration_weeks',
    ];

    protected $casts = [
        'order' => 'integer',
        'duration_weeks' => 'integer',
    ];

    public function courses(): HasMany
    {
        return $this->hasMany(AfiCourse::class)->orderBy('order');
    }

    public function students(): HasMany
    {
        return $this->hasMany(AfiStudent::class);
    }

    /**
     * Subject-level grouping under this level (e.g. Fórmate -> Sanidad Interior,
     * Vida Familiar, Liderazgo, Casas de Bendición).
     */
    public function modulos(): HasMany
    {
        return $this->hasMany(Modulo::class, 'afi_level_id');
    }

    /**
     * Cohort groups offered at this level. Used by Niveles CRUD to refuse
     * deletion of a level that still has cohortes.
     */
    public function cohortes(): HasMany
    {
        return $this->hasMany(Cohorte::class, 'afi_level_id');
    }

    public function name(string $locale): string
    {
        return $locale === 'en' ? $this->name_en : $this->name_es;
    }

    public function tagline(string $locale): string
    {
        return $locale === 'en' ? $this->tagline_en : $this->tagline_es;
    }

    public function description(string $locale): string
    {
        return $locale === 'en' ? $this->description_en : $this->description_es;
    }

    public function objectives(string $locale): ?string
    {
        return $locale === 'en' ? $this->objectives_en : $this->objectives_es;
    }
}
