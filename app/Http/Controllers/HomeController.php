<?php

namespace App\Http\Controllers;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Event;
use App\Models\Familia;
use App\Models\Modulo;
use App\Models\Persona;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $featuredEvents = Event::query()
            ->where('is_featured', true)
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->limit(3)
            ->get();

        $levels = AfiLevel::with('courses')
            ->orderBy('order')
            ->get();

        $stats = [
            'members' => Persona::count(),
            'levels' => AfiLevel::count(),
            'events' => Event::where('starts_at', '>=', now())->count(),
            'families' => Familia::count(),
        ];

        // Módulos con contenido multimedia para el panel de Enseñanza
        $featuredModules = Modulo::with('level')
            ->where(function ($q) {
                $q->whereNotNull('video_url')
                  ->orWhereNotNull('imagen_1')
                  ->orWhereNotNull('youtube_url');
            })
            ->orderBy('updated_at', 'desc')
            ->limit(3)
            ->get()
            ->map(fn (Modulo $m) => [
                'id' => $m->id,
                'nombre' => $m->nombre,
                'descripcion' => $m->descripcion,
                'video_url' => $m->video_url,
                'imagen_1' => $m->imagen_1,
                'imagen_2' => $m->imagen_2,
                'youtube_url' => $m->youtube_url,
                'instagram_url' => $m->instagram_url,
                'level' => $m->level ? [
                    'id' => $m->level->id,
                    'slug' => $m->level->slug,
                    'name_es' => $m->level->name_es,
                    'name_en' => $m->level->name_en,
                ] : null,
            ])
            ->values();

        return Inertia::render('Home', [
            'levels' => $levels,
            'featuredEvents' => $featuredEvents,
            'stats' => $stats,
            'featuredModules' => $featuredModules,
            'teachingVideoUrl' => SiteSetting::get('teaching.video_url'),
            'homePrayer' => SiteSetting::get('home.prayer'),
            'homePrayerRef' => SiteSetting::get('home.prayer_ref'),
        ]);
    }
}
