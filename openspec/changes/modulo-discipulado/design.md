# Design: Módulo Discipulado

## Technical Approach

Add a `Discipulado_historial` audit table that records every `pastor_id` change on a persona. Hook into `PersonaController::update()` to auto-insert history rows when the stored and incoming values differ. Enhance the existing persona Index panel with a "Discipulado" section showing current tutor, time statistics, and change history. Build a dedicated dashboard at `/gestor/Discipulado` with real stats cards, top-tutor Tailwind bar chart, and "personas sin tutor" table — replacing mock data with live queries. All gated behind the new `gestionar_Discipulado` Spatie permission.

## Architecture Decisions

| # | Option | Tradeoff | Decision |
|---|--------|----------|----------|
| D1 | **History in controller vs observer** | Observer is magic & indirect; controller is explicit, obvious, debuggable | **Controller**: record in `update()` before `$persona->update($validated)` — the dev reading update() sees the side effect |
| D2 | **Separate DiscipuladoController vs extending Dashboard** | New controller isolates concern; modifying Dashboard.tsx violates single-purpose | **New controller + new page**: dedicated `/gestor/Discipulado` route |
| D3 | **Client-side vs server-side time stats** | Server endpoint adds latency per panel-open; client computes instantly from loaded historial | **Client-side**: eager-load `historialDiscipulado` in index, compute "X meses Y días" in JS |
| D4 | **Tailwind bars vs recharts/chart.js** | Recharts unavailable; chart lib is heavy for 1 bar chart | **Tailwind**: `width: (disciples / maxDisciples) * 100%` on coloured divs |

## Data Flow — Tutor Reassignment

```
Panel "Cambiar" click → Inline Select (filtered by cargos_mentores)
    → PUT /gestor/personas/{id} {pastor_id: 99, tutor_motivo: "..."}
        → update() compares getOriginal('pastor_id') !== validated['pastor_id']
            → DiscipuladoHistorial::create({tutor_anterior: old, tutor_nuevo: new, ...})
        → $persona->update($validated)
    → redirect route('gestor.personas.index', {expand: id})
        → Inertia re-renders Index with expanded panel open
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `database/migrations/..._create_Discipulado_historial.php` | Create | New table with FKs to personas×3 + users, indexed |
| `app/Models/DiscipuladoHistorial.php` | Create | Fillable + BelongsTo relationships |
| `app/Models/Persona.php` | Modify | Add `historialDiscipulado()` HasMany |
| `app/Http/Controllers/Gestor/PersonaController.php` | Modify | `update()`: record history on pastor_id diff; `index()`: eager load historial |
| `app/Http/Controllers/Gestor/DiscipuladoController.php` | Create | `dashboard()`: queries stats/top-tutors/untutored, renders Inertia page |
| `routes/web.php` | Modify | Add `/gestor/Discipulado` → DiscipuladoController@dashboard with `can:gestionar_Discipulado` |
| `resources/js/pages/Gestor/Personas/Index.tsx` | Modify | Add "Discipulado" panel card between "Espiritual" and "Familia" in expanded sections (mobile + desktop), with tutor selector and historial table |
| `resources/js/pages/Gestor/Discipulado/Dashboard.tsx` | Create | Stats cards, Tailwind bar chart, untutored table |
| `resources/js/layouts/GestorLayout.tsx` | Modify | Add perm-gated "Discipulado" nav item between Dashboard and Personas |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | Add `gestionar_Discipulado` → 31 perms total; admin now 23 |
| `tests/Feature/RolesAndPermissionsSeederTest.php` | Modify | Update counts: 30→31 perms, 22→23 admin; add `gestionar_Discipulado` assertions |

## Interfaces / Contracts

**DiscipuladoController::dashboard props:**
```php
[
    'stats' => ['totalPersonas', 'conTutor', 'sinTutor', 'tutoresActivos'],
    'topTutores' => [{id, nombres, apellidos, cargo, discipulos_count}],
    'sinTutorList' => [{id, nombres, apellidos, cargo}],
]
```

**Panel — Index eager load addition:**
```php
->with(['pastor', 'historialDiscipulado' => fn($q) =>
    $q->with(['tutorAnterior','tutorNuevo','cambiadoPor'])->orderByDesc('fecha_cambio')->limit(10),
    'familias.personas', 'user.roles'])
```

## Testing Strategy

| Layer | What | Approach |
|-------|------|----------|
| Unit — Pest | Historial insert on pastor_id change (old≠new, old=null, new=null, no-op) | `PersonaController::update()` feature tests with RefreshDatabase |
| Unit — Pest | Total perms=31, admin=23, idempotent re-seed | Extend existing `RolesAndPermissionsSeederTest` |
| Integration | `gestionar_Discipulado` gates dashboard → 403 for profesor/estudiante | Route assertion + actingAs |
| Integration | Nav item hidden when user lacks permission | Component test or manual verification |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

- Migration is additive only (new table + index). No existing columns modified.
- Permission seeder change is idempotent (`firstOrCreate`).
- Rollback: `php artisan migrate:rollback --step=1`, then remove permission from seeder and re-seed. No persona data lost.

## Open Questions

None — all design decisions resolved against the live codebase.
