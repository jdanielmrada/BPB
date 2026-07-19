<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'events';

    protected $fillable = [
        'slug',
        'name_es',
        'name_en',
        'category',
        'starts_at',
        'ends_at',
        'location',
        'image_path',
        'excerpt_es',
        'excerpt_en',
        'description_es',
        'description_en',
        'agenda_es',
        'agenda_en',
        'speakers_es',
        'speakers_en',
        'is_featured',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'is_featured' => 'boolean',
        'deleted_at' => 'datetime',
    ];

    public function name(string $locale): string
    {
        return $locale === 'en' ? $this->name_en : $this->name_es;
    }

    public function excerpt(string $locale): ?string
    {
        return $locale === 'en' ? $this->excerpt_en : $this->excerpt_es;
    }

    public function description(string $locale): ?string
    {
        return $locale === 'en' ? $this->description_en : $this->description_es;
    }

    public function status(): string
    {
        $now = Carbon::now();
        if ($this->starts_at->isFuture()) {
            return 'upcoming';
        }
        if ($this->ends_at && $this->ends_at->isPast()) {
            return 'past';
        }
        return 'ongoing';
    }

    public function ministerios(): BelongsToMany
    {
        return $this->belongsToMany(Ministerio::class, 'event_ministerio')
            ->withTimestamps();
    }
}
