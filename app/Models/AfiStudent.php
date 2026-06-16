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
        'full_name',
        'afi_level_id',
        'photo_path',
        'joined_at',
        'testimony_es',
        'testimony_en',
        'is_featured',
    ];

    protected $casts = [
        'joined_at' => 'date',
        'is_featured' => 'boolean',
    ];

    public function level(): BelongsTo
    {
        return $this->belongsTo(AfiLevel::class, 'afi_level_id');
    }

    public function testimony(string $locale): ?string
    {
        return $locale === 'en' ? $this->testimony_en : $this->testimony_es;
    }
}
