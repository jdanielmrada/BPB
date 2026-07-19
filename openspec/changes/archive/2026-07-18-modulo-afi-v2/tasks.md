# Tasks: Módulo AFI v2

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 1200–1500 (44 files) |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 → PR 2 → PR 3 → PR 4 → PR 5 |
| Delivery strategy | ask-always |
| Chain strategy | feature-branch-chain |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Foundation: migrations + models + types | PR 1 | `php artisan migrate:fresh --seed; ./vendor/bin/pest --filter=RolesAndPermissionsSeederTest` | `php artisan migrate` — verify `modulos`, `cohortes.profesor_id`, `proyectos.modulo_id` exist | `php artisan migrate:rollback --step=3` |
| 2 | Niveles CRUD with permission gating | PR 2 | `./vendor/bin/pest tests/Feature/NivelCrudTest` | `GET /gestor/niveles` → list; `POST /gestor/niveles` → create; `DELETE /gestor/niveles/1` → guard | Revert `app/Http/Controllers/Gestor/NivelController.php` + `routes/web.php` nivel block |
| 3 | Módulos CRUD + Persona search + Cohorte profesor/seccion | PR 3 | `./vendor/bin/pest --filter="ModuloCrudTest|PersonaSearchTest|CohorteCrudTest"` | `GET /gestor/modulos` → grouped list; `GET /gestor/personas/search?q=Juan` → JSON; cohorte edit with profesor | Revert 3 controller files + routes block + 7 views |
| 4 | Mass enrollment + Proyectos module chain | PR 4 | `./vendor/bin/pest --filter="AfiStudentEnrollmentTest|ProyectoEvaluationTest"` | `POST /gestor/afi-estudiantes` with `persona_ids[]` → creates N; proyecto create with module cascade | Revert AfiStudentController + ProyectoController + 5 views |
| 5 | Navigation + permissions + seeder + full suite | PR 5 | `./vendor/bin/pest` (full suite) | `php artisan db:seed --class=RolesAndPermissionsSeeder` → 26 perms; nav shows 5 AFI items for admin | Revert GestorLayout + RoleForm + seeder changes; `migrate:rollback` permissions |

---

## Phase 1: Database Foundation (PR 1, base: tracker branch)

- [x] 1.1 RED: Write migration test `tests/Feature/MigracionModuloAfiV2Test.php` — assert `modulos` table, `cohortes.profesor_id`, `cohortes.seccion`, `proyectos.modulo_id` exist after migrate
- [x] 1.2 GREEN: Create migration `create_modulos_table` — id, nombre (unique), descripcion (nullable), afi_level_id FK, timestamps
- [x] 1.3 GREEN: Create migration `add_profesor_seccion_to_cohortes` — profesor_id FK(personas, nullable), seccion string nullable
- [x] 1.4 GREEN: Create migration `add_modulo_id_to_proyectos` — modulo_id FK(modulos, nullable)
- [x] 1.5 GREEN: Create `app/Models/Modulo.php` — fillable `[nombre, descripcion, afi_level_id]`, `belongsTo(AfiLevel)`, `hasMany(Proyecto)`
- [x] 1.6 GREEN: Update `app/Models/AfiLevel.php` — add `hasMany(Modulo)`
- [x] 1.7 GREEN: Update `app/Models/Cohorte.php` — add `profesor_id, seccion` fillable, `belongsTo(Persona, 'profesor_id')`
- [x] 1.8 GREEN: Update `app/Models/Proyecto.php` — add `modulo_id` fillable, `belongsTo(Modulo)`
- [x] 1.9 GREEN: Update `resources/js/types/index.ts` — add `ModuloModel`, update `CohorteModel` (+profesor_id, seccion, profesor?), update `ProyectoModel` (+modulo_id, modulo?)
- [x] 1.10 VERIFY: Run migration test — all assertions pass

## Phase 2: Niveles CRUD (PR 2, base: PR 1 branch)

- [x] 2.1 RED: Write `tests/Feature/NivelCrudTest.php` — create, list ordered, edit, delete-with-deps guard, 403 without permission
- [x] 2.2 GREEN: Create `app/Http/Controllers/Gestor/NivelController.php` — index(orderBy orden), create, store, edit, update, destroy (guard: has cohortes or modulos → error)
- [x] 2.3 GREEN: Create `resources/js/pages/Gestor/Afi/Niveles/Index.tsx` — CRUD table with nombre, descripcion, orden
- [x] 2.4 GREEN: Create `resources/js/pages/Gestor/Afi/Niveles/Create.tsx` — form: nombre, descripcion, orden
- [x] 2.5 GREEN: Create `resources/js/pages/Gestor/Afi/Niveles/Edit.tsx` — pre-filled form
- [x] 2.6 GREEN: Add `gestor.niveles.*` routes to `routes/web.php` gated by `can:gestionar_niveles`
- [x] 2.7 VERIFY: Run `./vendor/bin/pest tests/Feature/NivelCrudTest` — all green

## Phase 3: Módulos + Persona Search + Cohortes Update (PR 3, base: PR 2 branch)

- [x] 3.1 RED: Write `tests/Feature/ModuloCrudTest.php` — create, list grouped, edit, delete-with-proyectos guard, 403
- [x] 3.2 RED: Write `tests/Feature/PersonaSearchTest.php` — ≥4 chars returns results, <4 chars empty, max 20, auth required, 401 unauthenticated
- [x] 3.3 RED: Extend `tests/Feature/CohorteCrudTest.php` — create/edit with profesor + seccion, show displays both, nullable works
- [x] 3.4 GREEN: Create `app/Http/Controllers/Gestor/ModuloController.php` — index(grouped by level), create, store, edit, update, destroy (guard: has proyectos → error)
- [x] 3.5 GREEN: Create `resources/js/pages/Gestor/Afi/Modulos/Index.tsx` — grouped by level name, CRUD table
- [x] 3.6 GREEN: Create `resources/js/pages/Gestor/Afi/Modulos/Create.tsx` — form: nombre, descripcion, level dropdown
- [x] 3.7 GREEN: Create `resources/js/pages/Gestor/Afi/Modulos/Edit.tsx` — pre-filled form
- [x] 3.8 GREEN: Add `gestor.modulos.*` routes to `routes/web.php` gated by `can:gestionar_modulos`
- [x] 3.9 GREEN: Add `search(Request)` to `app/Http/Controllers/Gestor/PersonaController.php` — LIKE nombres+apellidos, ≥4 chars → JSON `[{id,nombres,apellidos}]` max 20
- [x] 3.10 GREEN: Add `GET /gestor/personas/search` route to `routes/web.php` — auth middleware only, no `can:`
- [x] 3.11 GREEN: Update `app/Http/Controllers/Gestor/CohorteController.php` — add `profesor_id, seccion` to store/update validation; load `profesor` in index/show; pass `personas` to create/edit
- [x] 3.12 GREEN: Update `resources/js/pages/Gestor/Afi/Cohortes/Index.tsx` — show profesor name + seccion badge per row
- [x] 3.13 GREEN: Update `resources/js/pages/Gestor/Afi/Cohortes/Create.tsx` — add profesor dropdown + seccion input
- [x] 3.14 GREEN: Update `resources/js/pages/Gestor/Afi/Cohortes/Edit.tsx` — add profesor dropdown + seccion input
- [x] 3.15 GREEN: Update `resources/js/pages/Gestor/Afi/Cohortes/Show.tsx` — display profesor name + seccion badge
- [x] 3.16 VERIFY: Run `./vendor/bin/pest --filter="ModuloCrudTest|PersonaSearchTest|CohorteCrudTest"` — all green

## Phase 4: Enrollment Redesign + Proyectos Module Chain (PR 4, base: PR 3 branch)

- [x] 4.1 RED: Extend `tests/Feature/AfiStudentEnrollmentTest.php` — mass enroll N personas, duplicate skip, transaction rollback on invalid ID, auto-assign profesor
- [x] 4.2 RED: Extend `tests/Feature/ProyectoEvaluationTest.php` — create with modulo_id, module filters cohortes by level, cohorte filters students, index filters by modulo
- [x] 4.3 GREEN: Update `AfiStudentController::store` — accept `persona_ids[]`, wrap in `DB::transaction`, loop create (skip duplicates via unique constraint catch), auto-assign `mentor_id = cohorte.profesor_id`
- [x] 4.4 GREEN: Update `AfiStudentController::create` — remove preloaded personas/mentores; pass `cohortes` (with nivel info) + `levels` only
- [x] 4.5 GREEN: Redesign `resources/js/pages/Gestor/Afi/AfiEstudiantes/Create.tsx` — server search (≥4 chars → async fetch `/gestor/personas/search`), multi-select personas, cohorte dropdown, profesor read-only (auto from cohorte)
- [x] 4.6 GREEN: Update `resources/js/pages/Gestor/Afi/AfiEstudiantes/Index.tsx` — show mentor name per row
- [x] 4.7 GREEN: Update `ProyectoController::create` — load modulos, accept `modulo_id` query param → filter cohortes by module's level → filter students by cohorte
- [x] 4.8 GREEN: Update `ProyectoController::store` — add `modulo_id` required validation
- [x] 4.9 GREEN: Update `ProyectoController::index` — add modulo filter column + `modulo_id` filter
- [x] 4.10 GREEN: Update `resources/js/pages/Gestor/Afi/Proyectos/Create.tsx` — cascading selects: modulo→cohorte→student via Inertia reload
- [x] 4.11 GREEN: Update `resources/js/pages/Gestor/Afi/Proyectos/Index.tsx` — add modulo filter dropdown
- [x] 4.12 GREEN: Update `resources/js/pages/Gestor/Afi/Proyectos/Show.tsx` — display modulo name
- [x] 4.13 VERIFY: Run `./vendor/bin/pest --filter="AfiStudentEnrollmentTest|ProyectoEvaluationTest"` — all green

## Phase 5: Navigation + Permissions + Seeder + Final Integration (PR 5, base: PR 4 branch)

- [x] 5.1 RED: Write `tests/Feature/NavigationPermissionTest.php` — admin sees 5 AFI items, profesor sees only Cohortes, estudiante sees none
- [x] 5.2 GREEN: Update `resources/js/layouts/GestorLayout.tsx` — extend `afiSubItems`: +Niveles (BookKey, gestionar_niveles), +Módulos (Layers, gestionar_modulos); update `isAfiOpen` initial state for new routes
- [x] 5.3 GREEN: Update `resources/js/pages/Gestor/Roles/Partials/RoleForm.tsx` — AFI category: add gestionar_niveles + gestionar_modulos (3→5 items)
- [x] 5.4 GREEN: Update `database/seeders/RolesAndPermissionsSeeder.php` — add `gestionar_niveles`, `gestionar_modulos` (24→26 perms); assign both to admin; update comment
- [x] 5.5 GREEN: Update `database/seeders/DemoDataSeeder.php` — add demo modulos (4 for Fórmate), add profesor+seccion to demo cohortes
- [x] 5.6 GREEN: Update `tests/Feature/RolesAndPermissionsSeederTest.php` — assert 26 permissions, admin has gestionar_niveles + gestionar_modulos
- [x] 5.7 GREEN: Audit `routes/web.php` — verify all new routes have correct `can:` middleware; verify persona search route has `auth` only
- [x] 5.8 VERIFY: Run `./vendor/bin/pest` — full suite green; `php artisan migrate:fresh --seed` succeeds; all 7 sub-modules work end-to-end
