<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Event::query()->orderBy('starts_at');

        if ($category = $request->string('category')->toString()) {
            $query->where('category', $category);
        }

        if ($status = $request->string('status')->toString()) {
            match ($status) {
                'upcoming' => $query->where('starts_at', '>=', now()),
                'ongoing' => $query->where('starts_at', '<=', now())
                    ->where(function ($q) {
                        $q->whereNull('ends_at')->orWhere('ends_at', '>=', now());
                    }),
                'past' => $query->where('starts_at', '<', now()),
                default => null,
            };
        }

        if ($search = $request->string('q')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name_es', 'like', "%{$search}%")
                    ->orWhere('name_en', 'like', "%{$search}%");
            });
        }

        $events = $query->get();

        return Inertia::render('Events/Index', [
            'events' => $events,
            'filters' => [
                'category' => $request->string('category')->toString() ?: null,
                'status' => $request->string('status')->toString() ?: null,
                'q' => $request->string('q')->toString() ?: null,
            ],
        ]);
    }

    public function show(Event $event): Response
    {
        $related = Event::query()
            ->where('id', '!=', $event->id)
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->limit(3)
            ->get();

        return Inertia::render('Events/Show', [
            'event' => $event,
            'related' => $related,
        ]);
    }
}
