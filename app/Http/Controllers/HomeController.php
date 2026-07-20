<?php

namespace App\Http\Controllers;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Event;
use App\Models\Familia;
use App\Models\Persona;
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

        return Inertia::render('Home', [
            'levels' => $levels,
            'featuredEvents' => $featuredEvents,
            'stats' => $stats,
        ]);
    }
}
