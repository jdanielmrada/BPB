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

        // Soft-deleted events are hidden from the public listing by default —
        // the SoftDeletes trait on the model filters them out of every query.
        $events = $query->paginate(9)->withQueryString();

        return Inertia::render('Events/Index', [
            'events' => $events,
            'filters' => [
                'category' => $request->string('category')->toString() ?: null,
                'status' => $request->string('status')->toString() ?: null,
                'q' => $request->string('q')->toString() ?: null,
            ],
        ]);
    }

    public function show($slug): Response
    {
        // Look up by slug across trashed rows so soft-deleted (cancelled)
        // events still render their page with a "cancelled" banner instead
        // of 404-ing. Route model binding can't express that lookup.
        $event = Event::withTrashed()->where('slug', $slug)->firstOrFail();

        $related = Event::query()
            ->where('id', '!=', $event->id)
            ->whereNull('deleted_at')
            ->where('starts_at', '>=', now())
            ->orderBy('starts_at')
            ->limit(3)
            ->get();

        return Inertia::render('Events/Show', [
            'event' => $event,
            'cancelled' => $event->trashed(),
            'related' => $related,
        ]);
    }
}
