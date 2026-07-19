# Design: Módulo AFI v2

## Technical Approach

Follow existing Laravel 12 + Inertia + React 19 patterns: controllers in `Gestor\`, models in `Models\`, Inertia-rendered React views under `pages/Gestor/Afi/`. Three new DB migrations extend the schema without touching existing data. Persona search is a lightweight JSON endpoint on the existing `PersonaController`. Cascade filtering (proyecto module→cohorte→student) uses client-side state + Inertia reload, not a custom API.

## Architecture Decisions

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Persona search: new `SearchController` vs add `search()` to `PersonaController` | New controller = clean separation but 1 method; existing controller = no new file, consistent with the project's flat structure | **Add to PersonaController** — matches `updateCargo`/`storeUser` pattern on `UsuarioGestorController` where related actions live together |
| Cascade filtering (proyecto): client-side state + Inertia reload vs dedicated API endpoints | API gives real-time UX but needs 2 new endpoints + JS fetch logic; Inertia reload is simpler, matches the project's page-refresh pattern | **Inertia reload** — server renders filtered dropdowns on each create/reload, no new API surface |
| Mass enrollment: validate-then-loop vs DB::transaction | Loop-without-transaction risks partial state; transaction gives atomicity | **DB::transaction** — all-or-nothing per spec. Duplicate-skip happens inside the transaction via unique constraint + catch |

## Data Flow

```
Proyecto Create (cascade):         Enrollment (multi-select):
                                   
 Modulo select ──→ server reload   User types ≥4 chars
   │  (filters cohortes            │  │
   │   by module's level)          │  ▼
   ▼                               │  GET /gestor/personas/search?q=
 Cohorte select ──→ server reload  │  → PersonaController::search()
   │  (filters AfiStudents          │  → returns JSON [{id, nombres, apellidos}]
   │   by cohorte_id)              │  
   ▼                               ▼
 Student select ──→ form submit    Multi-select personas → form submit
                                    → AfiStudentController::store(persona_ids[])
                                    → DB::transaction: loop → create or skip duplicates
                                    → redirect with success/flash
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `app/Models/Modulo.php` | **Create** | `belongsTo(AfiLevel)`, `hasMany(Proyecto)`, fillable: `nombre, descripcion, afi_level_id` |
| `app/Models/AfiLevel.php` | Modify | Add `hasMany(Modulo)` |
| `app/Models/Cohorte.php` | Modify | Add `profesor_id, seccion` to fillable, `belongsTo(Persona, 'profesor_id')`, `belongsTo(Persona)` for profesor |
| `app/Models/Proyecto.php` | Modify | Add `modulo_id` to fillable, `belongsTo(Modulo)` |
| `database/migrations/…create_modulos_table.php` | **Create** | `modulos`: id, nombre, descripcion(nullable), afi_level_id FK, timestamps |
| `database/migrations/…add_profesor_seccion_to_cohortes.php` | **Create** | Add `profesor_id` FK(personas, nullable) + `seccion` string nullable to `cohortes` |
| `database/migrations/…add_modulo_id_to_proyectos.php` | **Create** | Add `modulo_id` FK(modulos, nullable) to `proyectos` |
| `app/Http/Controllers/Gestor/NivelController.php` | **Create** | CRUD for AfiLevel: index, create, store, edit, update, destroy. Uses existing `order` column. Delete guard: has cohortes or modulos → error |
| `app/Http/Controllers/Gestor/ModuloController.php` | **Create** | CRUD for Modulo: index (grouped by level), create, store, edit, update, destroy. Delete guard: has proyectos → error |
| `app/Http/Controllers/Gestor/PersonaController.php` | Modify | Add `search(Request)` method: LIKE on nombres+apellidos, ≥4 chars, max 20, JSON response. Route: `gestor.personas.search` |
| `app/Http/Controllers/Gestor/CohorteController.php` | Modify | Add `profesor_id, seccion` to validation + store/update. Load `profesor` relationship in index/show. Pass `personas` to create/edit for profesor dropdown |
| `app/Http/Controllers/Gestor/AfiStudentController.php` | Modify | `store`: accept `persona_ids` array, wrap in `DB::transaction`, loop create (skip duplicates via unique constraint catch), return flash with created/skipped counts. Remove `mentor_id` from form — auto-assign `cohorte.profesor_id`. |
| `app/Http/Controllers/Gestor/ProyectoController.php` | Modify | `create`: accept `modulo_id` query param → filter cohortes by level. `store`: add `modulo_id` validation. `index`: add modulo filter, show modulo name |
| `routes/web.php` | Modify | Add `gestor.niveles.*` (can:gestionar_niveles), `gestor.modulos.*` (can:gestionar_modulos), `GET /gestor/personas/search` (auth only, no can:) |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | Add `gestionar_niveles`, `gestionar_modulos` → 24→26 perms. Admin gains both. Update comment |
| `database/seeders/DemoDataSeeder.php` | Modify | Add demo modulos (4 for Fórmate), add profesor+seccion to demo cohortes |
| `resources/js/layouts/GestorLayout.tsx` | Modify | Extend `afiSubItems` array: +Niveles (gestionar_niveles, BookKey), +Módulos (gestionar_modulos, Layers). Update `isAfiOpen` initial state |
| `resources/js/types/index.ts` | Modify | Add `ModuloModel`, update `CohorteModel` (+profesor_id, seccion, profesor?), update `ProyectoModel` (+modulo_id, modulo?) |
| `resources/js/pages/Gestor/Afi/Niveles/Index.tsx` | **Create** | CRUD table with orden, nombre, descripcion. Delete button |
| `resources/js/pages/Gestor/Afi/Niveles/Create.tsx` | **Create** | Form: nombre, descripcion, orden |
| `resources/js/pages/Gestor/Afi/Niveles/Edit.tsx` | **Create** | Pre-filled form |
| `resources/js/pages/Gestor/Afi/Modulos/Index.tsx` | **Create** | Grouped by level name, CRUD table |
| `resources/js/pages/Gestor/Afi/Modulos/Create.tsx` | **Create** | Form: nombre, descripcion, level dropdown |
| `resources/js/pages/Gestor/Afi/Modulos/Edit.tsx` | **Create** | Pre-filled form |
| `resources/js/pages/Gestor/Afi/AfiEstudiantes/Create.tsx` | Modify | Redesign: server search (≥4 chars), multi-select personas, cohorte dropdown, profesor read-only (auto from cohorte), no manual mentor |
| `resources/js/pages/Gestor/Afi/Proyectos/Create.tsx` | Modify | Cascading selects: modulo→cohorte→student via Inertia reload |
| `resources/js/pages/Gestor/Afi/Proyectos/Index.tsx` | Modify | Add modulo filter column + filter dropdown |
| `resources/js/pages/Gestor/Afi/Cohortes/Index.tsx` | Modify | Show profesor name + seccion badge per row |
| `resources/js/pages/Gestor/Afi/Cohortes/Create.tsx` | Modify | Add profesor dropdown + seccion input |
| `resources/js/pages/Gestor/Afi/Cohortes/Edit.tsx` | Modify | Add profesor dropdown + seccion input |
| `resources/js/pages/Gestor/Afi/Cohortes/Show.tsx` | Modify | Display profesor name + seccion badge |
| `resources/js/pages/Gestor/Roles/Partials/RoleForm.tsx` | Modify | Update AFI category: add gestionar_niveles, gestionar_modulos (3→5 items) |

## Interfaces / Contracts

```php
// Modulo model fillable
['nombre', 'descripcion', 'afi_level_id']

// Persona search response
// GET /gestor/personas/search?q={query}
// Response: [{id: int, nombres: string, apellidos: string}, ...]  max 20

// Mass enrollment request
// POST /gestor/afi-estudiantes
// Body: { persona_ids: int[], cohorte_id: int, afi_level_id: int, joined_at: date }
// Mentor auto-assigned: AfiStudent.mentor_id = Cohorte.profesor_id
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | NivelController CRUD + delete guard, ModuloController CRUD + delete guard | Pest feature tests gated by permissions |
| Unit | Persona search: ≥4 chars returns results, <4 returns [], max 20, auth required | Pest HTTP test |
| Unit | Mass enrollment: creates N records, skips duplicates, rolls back on invalid ID | Pest feature test |
| Integration | Seeder: 26 permissions, admin has all, idempotent | Pest seeder test (update existing count) |
| Unit | Proyecto cascade: module filters cohortes, cohorte filters students | Pest feature test |
| Unit | Cohorte profesor+seccion: create/edit with fields, show displays them | Pest feature test |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary. All changes are standard Laravel REST controllers + Inertia views within existing `can:` middleware pattern.

## Migration / Rollout

No data migration required — all new columns are nullable and new tables are additive. Rollout: deploy migrations, seed permissions, deploy code. Rollback: `migrate:rollback` the 3 new migrations, deploy previous commit. No feature flags needed — route gating via `can:` middleware handles gradual access.

## Open Questions

- [ ] Should the profesor dropdown in Cohorte create/show filter by `cargos_mentores` for better UX, or show all personas? (Proposal says "maybe filter" — recommend showing all for MVP, iterate later)
- [ ] Should the enrollment Create.tsx multi-select use a custom React component (e.g., react-select) or a native `<select multiple>`? Recommend native for simplicity per existing patterns
