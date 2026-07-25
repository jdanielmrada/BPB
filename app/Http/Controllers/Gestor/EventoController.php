<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Ministerio;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class EventoController extends Controller
{
    /**
     * Category enum mirrored from the events table comment in the original
     * migration. Exposed to the Index view as a static list so the front-end
     * can render the category dropdown without duplicating the value set.
     */
    private const CATEGORIES = ['conference', 'retreat', 'youth', 'family', 'outreach', 'worship'];

    public function index(Request $request)
    {
        $query = Event::withTrashed()->withCount('ministerios');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name_es', 'like', "%{$search}%")
                    ->orWhere('name_en', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('status')) {
            match ($request->input('status')) {
                'cancelled' => $query->onlyTrashed(),
                'upcoming' => $query->where('starts_at', '>=', now())->whereNull('deleted_at'),
                'ongoing' => $query->where('starts_at', '<=', now())
                    ->whereNull('deleted_at')
                    ->where(function ($q) {
                        $q->whereNull('ends_at')->orWhere('ends_at', '>=', now());
                    }),
                'past' => $query->where('ends_at', '<', now())->whereNull('deleted_at'),
                default => null,
            };
        }

        $eventos = $query->orderBy('starts_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Gestor/Eventos/Index', [
            'eventos' => $eventos,
            'filters' => $request->only('search', 'category', 'status'),
            'categories' => self::CATEGORIES,
        ]);
    }

    public function create()
    {
        $ministerios = Ministerio::orderBy('nombre')
            ->select('id', 'nombre')
            ->get();

        return Inertia::render('Gestor/Eventos/Create', [
            'ministerios' => $ministerios,
            'categories' => self::CATEGORIES,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('events', 'public');
        }

        $ministerios = $validated['ministerios'] ?? [];
        unset($validated['image'], $validated['ministerios']);

        $evento = Event::create($validated);
        $evento->ministerios()->sync($ministerios);

        return redirect()->route('gestor.eventos.index')
            ->with('success', 'Evento creado correctamente.');
    }

    public function show(Event $evento)
    {
        $evento->load('ministerios');

        return Inertia::render('Gestor/Eventos/Show', [
            'evento' => $evento,
        ]);
    }

    public function edit(Event $evento)
    {
        $evento->load('ministerios');
        $ministerios = Ministerio::orderBy('nombre')
            ->select('id', 'nombre')
            ->get();

        return Inertia::render('Gestor/Eventos/Edit', [
            'evento' => $evento,
            'ministerios' => $ministerios,
            'categories' => self::CATEGORIES,
        ]);
    }

    public function update(Request $request, Event $evento)
    {
        $validated = $this->validatePayload($request, $evento);

        if ($request->hasFile('image')) {
            // Replace old image: drop the previous file from public storage before
            // storing the new one so we don't leave orphans behind.
            if ($evento->image_path && Storage::disk('public')->exists($evento->image_path)) {
                Storage::disk('public')->delete($evento->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('events', 'public');
        }

        $ministerios = $validated['ministerios'] ?? [];
        unset($validated['image'], $validated['ministerios']);

        $evento->update($validated);
        $evento->ministerios()->sync($ministerios);

        return redirect()->route('gestor.eventos.index')
            ->with('success', 'Evento actualizado correctamente.');
    }

    public function destroy(Event $evento)
    {
        $evento->delete();

        return redirect()->route('gestor.eventos.index')
            ->with('success', 'Evento cancelado correctamente.');
    }

    public function horario(Request $request)
    {
        $weekStart = $request->date('week')
            ? $request->date('week')->startOfWeek()
            : now()->startOfWeek();

        $weekEnd = (clone $weekStart)->endOfWeek();

        $events = Event::query()
            ->whereNull('deleted_at')
            ->whereBetween('starts_at', [$weekStart, $weekEnd])
            ->orderBy('starts_at')
            ->get()
            ->groupBy(function ($event) {
                return $event->starts_at->format('Y-m-d');
            });

        return Inertia::render('Gestor/Eventos/Horario', [
            'events' => $events,
            'weekStart' => $weekStart->toDateString(),
            'weekEnd' => $weekEnd->toDateString(),
        ]);
    }

    public function restore($id)
    {
        $evento = Event::withTrashed()->findOrFail($id);
        $evento->restore();

        return redirect()->route('gestor.eventos.index')
            ->with('success', 'Evento restaurado correctamente.');
    }

    /**
     * Shared validation for store and update. Centralising the rules keeps
     * the slug unique-except-self logic in one place so the two endpoints
     * can't drift apart.
     */
    private function validatePayload(Request $request, ?Event $evento = null): array
    {
        return $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('events', 'slug')->ignore($evento?->id),
            ],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'starts_at' => 'required|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
            'location' => 'required|string|max:255',
            'image' => 'nullable|image|max:5120|mimes:jpg,jpeg,png,webp,gif,svg',
            'excerpt_es' => 'nullable|string|max:500',
            'excerpt_en' => 'nullable|string|max:500',
            'description_es' => 'nullable|string',
            'description_en' => 'nullable|string',
            'agenda_es' => 'nullable|string',
            'agenda_en' => 'nullable|string',
            'speakers_es' => 'nullable|string',
            'speakers_en' => 'nullable|string',
            'is_featured' => 'boolean',
            'ministerios' => 'nullable|array',
            'ministerios.*' => 'exists:ministerios,id',
        ]);
    }
}
