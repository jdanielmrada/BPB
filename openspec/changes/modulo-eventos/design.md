# Design: Módulo de Gestión de Eventos

## Technical Approach

Extend the existing `events` table with soft deletes and a ministerio pivot. Build a gestor CRUD controller (`Gestor\EventoController`) following the proven `MinisterioController` pattern: paginated index with filters, inline validation, pivot sync, and Inertia rendering. Modify the public `EventController` to paginate and handle soft-deleted events as "cancelled". Add navigation and permission assignments.

## Architecture Decisions

| Decision | Choice | Rejected | Rationale |
|---|---|---|---|
| **1. Controller name** | `Gestor\EventoController` | `EventoGestorController` | Follows namespace convention (`Gestor\{Entity}Controller`); no collision with public `EventController` |
| **2. Route binding** | `{evento}` (ID-based) for gestor, `{event:slug}` for public | `{evento:slug}` everywhere | ID binding simpler for gestor CRUD, consistent with `MinisterioController`. Public slug binding preserved for SEO |
| **3. Validation** | Inline in controller `$request->validate()` | FormRequest classes | MinisterioController already validates inline; avoids 2 extra files for this scope |
| **4. Restore method** | `POST /eventos/{id}/restore` | `PATCH` | Instruction-specified; POST with explicit intent is more intentional than PATCH for restore semantics |
| **5. Image storage** | `Storage::disk('public')->put('events/', $file)` with hashed name | Cloud storage (S3) | No external dependency; existing `php artisan storage:link` pattern |
| **6. Soft delete queries** | `->withTrashed()` only on cancelled filter; default excludes trashed | Always include trashed, filter in view | Laravel's SoftDeletes trait auto-filters; explicit opt-in for cancelled view keeps queries clean |
| **7. Ministerio selector** | Extract `MinisterioSelector` component as `Partials/MinisterioSelector.tsx` | Inline in Create/Edit forms | Reused across Create and Edit; follows ServidorSelector pattern from Ministerios module |
| **8. Public pagination** | `->paginate(9)` with Inertia preserveScroll + preserveState | AJAX-only load more | Inertia pagination preserves filters natively; "Cargar más" button reads `next_page_url` |

## Data Flow

```
Gestor Index: Filter form → router.get(route, filters) → EventoController::index
  → Event::withCount('ministerios') → paginate(10) → Inertia::render('Gestor/Eventos/Index')

Gestor Store: Form submit → post(route) → EventoController::store
  → validate → Storage::put('events/', image) → Event::create(...) → ministerios()->sync(ids)
  → redirect with flash

Public Load More: "Cargar más" click → router.get(?page=N, filters)
  → EventController::index → Event::paginate(9) → append to events.data[]
```

## File Changes

| File | Action | Description |
|---|---|---|
| `database/migrations/..._add_soft_deletes_to_events.php` | Create | `Schema::table('events', fn => $t->softDeletes())` |
| `database/migrations/..._create_event_ministerio_table.php` | Create | Pivot: `event_id` + `ministerio_id` with FK cascade + unique |
| `app/Models/Event.php` | Modify | + SoftDeletes, + HasHistory, + `ministerios()` BelongsToMany, + `scopeNotCancelled()` |
| `app/Models/Ministerio.php` | Modify | + `eventos()` BelongsToMany reverse |
| `app/Http/Controllers/Gestor/EventoController.php` | Create | Full CRUD: index(paginated+search+filter), create, store, show, edit, update, destroy(soft), restore |
| `app/Http/Controllers/EventController.php` | Modify | `->get()` → `->paginate(9)`, exclude soft-deleted from listing, show renders cancelled events |
| `routes/web.php` | Modify | + 8 routes under `gestor.eventos.*` group with `can:` middleware |
| `resources/js/pages/Gestor/Eventos/Index.tsx` | Create | Table: Nombre, Categoría, Fecha, Ubicación, Estado badge, Ministerios count, Acciones |
| `resources/js/pages/Gestor/Eventos/Create.tsx` | Create | Form with image upload preview + MinisterioSelector multi-select |
| `resources/js/pages/Gestor/Eventos/Edit.tsx` | Create | Same form, pre-populated, current image + change option |
| `resources/js/pages/Gestor/Eventos/Show.tsx` | Create | Detail card: all fields + ministerios list + permission-gated Edit/Delete |
| `resources/js/pages/Gestor/Eventos/Partials/MinisterioSelector.tsx` | Create | Searchable multi-select (ServidorSelector pattern) |
| `resources/js/pages/Events/Index.tsx` | Modify | Paginated data from `events.data`, "Cargar más" button, cancelled badge |
| `resources/js/pages/Events/Show.tsx` | Modify | Cancelled event banner + "Eventos relacionados" excludes cancelled |
| `resources/js/layouts/GestorLayout.tsx` | Modify | Nav item between Ministerios and Roles |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | Admin + `crear_eventos`, `editar_eventos`, `eliminar_eventos` (19→22 perms) |
| `resources/js/types/index.ts` | Modify | `EventStatus` adds `'cancelled'`, `EventModel` adds optional `cancelled` flag |

## Interfaces / Contracts

**EventoController validation (shared create/update):**
```php
'name_es' => 'required|string|max:255',
'name_en' => 'required|string|max:255',
'slug' => 'required|string|max:255|unique:events,slug' . ($evento ? ",{$evento->id}" : ''),
'category' => ['required', Rule::in(['conference','retreat','youth','family','outreach','worship'])],
'starts_at' => 'required|date',
'ends_at' => 'nullable|date|after_or_equal:starts_at',
'location' => 'required|string|max:255',
'image' => 'nullable|image|max:5120|mimes:jpg,jpeg,png,webp,gif,svg',
'ministerios' => 'nullable|array',
'ministerios.*' => 'exists:ministerios,id',
// ... nullable bilingual fields, is_featured boolean
```

**Event model additions:**
```php
use SoftDeletes;
use HasHistory;
protected $casts = ['deleted_at' => 'datetime'];

public function ministerios(): BelongsToMany;
public function scopeNotCancelled($query) { $query->whereNull('deleted_at'); }
// status() adds: if ($this->trashed()) return 'cancelled';
```

**TypeScript additions:**
```ts
type EventStatus = 'upcoming' | 'ongoing' | 'past' | 'cancelled';
```

## Testing Strategy

| Layer | What | Approach |
|---|---|---|
| Feature (Pest) | CRUD operations with auth | `actingAs(admin)` → create/edit/delete/restore events |
| Feature (Pest) | Permission gates | Unauthorized users → 403 on each gestor route |
| Feature (Pest) | Image validation | 5MB+ file → rejected, invalid mime → rejected |
| Feature (Pest) | Pivot sync | Create with ministerios[3,7], assert pivot has 2 rows; update removes one |
| Feature (Pest) | Soft delete flow | Delete → assert trashed; restore → assert not trashed; public shows "cancelled" |
| Feature (Pest) | Public pagination | Create 15 events → GET /eventos → assert 9 on page 1 |

No JS test runner configured; React views tested via Pest HTTP assertions on rendered Inertia responses.

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary. Standard Laravel web routes, validated image upload via Storage facade, no external command execution.

## Migration / Rollout

- Run migration to add `deleted_at` + create `event_ministerio` pivot.
- Re-seed: `php artisan db:seed --class=RolesAndPermissionsSeeder` (idempotent).
- Verify `php artisan storage:link` exists.
- No data migration needed — `deleted_at` defaults to null for existing events.
- Feature flag: not required; navigation item gated by `ver_eventos` permission already.

## Open Questions

- None — all design decisions resolved by existing patterns and specifications.
