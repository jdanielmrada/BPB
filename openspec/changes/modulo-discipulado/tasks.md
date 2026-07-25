# Tasks: Módulo Discipulado

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~625 |
| 400-line budget risk | Medium |
| Chained PRs recommended | Yes |
| Suggested split | PR1=backend (~170 lines), PR2=frontend+nav+perms (~455 lines) |
| Delivery strategy | ask-always |
| Chain strategy | stacked-to-main |
| Decision needed before apply | Yes |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Migration, models, controller history recording, Discipulado dashboard endpoint | PR 1 | `./vendor/bin/pest --filter=DiscipuladoHistorial` | `GET /gestor/Discipulado` as admin → 200 | Revert migration + drop route; no persona data loss |
| 2 | Frontend panel UI, dashboard, nav item, permission seeder, test updates | PR 2 | `./vendor/bin/pest` | Navigate `/gestor/Discipulado` + expand persona panel, verify actions gated | Revert seeder + re-seed; Discipulado panel cards degrade gracefully (no error) |

## Phase 1: Migration & Models

- [x] 1.1 Create migration for `Discipulado_historial` table (persona_id, tutor_anterior_id?, tutor_nuevo_id?, fecha_cambio, cambiado_por, motivo?) — FKs to personas, personas, personas, users; index on tutor_nuevo_id
- [x] 1.2 Create `DiscipuladoHistorial` model: `$fillable`, `belongsTo` for persona, tutorAnterior, tutorNuevo, cambiadoPor
- [x] 1.3 Add `historialDiscipulado()` HasMany to Persona
- [x] 1.4 Migrate + verify: `php artisan migrate` then `php artisan db:show` — confirm table and columns exist

## Phase 2: Backend — Controllers & Routes

- [x] 2.1 Write RED test: `./vendor/bin/pest --filter=DiscipuladoHistorial` — scenarios: first assignment, reassignment, no-op, removal, actor tracked
- [x] 2.2 Modify `PersonaController::update()`: compare `getOriginal('pastor_id')` with incoming value; insert DiscipuladoHistorial when differ, BEFORE `$persona->update()`
- [x] 2.3 Modify `PersonaController::index()`: add eager-load for `historialDiscipulado` (with tutorAnterior, tutorNuevo, cambiadoPor, desc, limit 10) + ensure `pastor` is loaded
- [x] 2.4 Create `DiscipuladoController` with `dashboard()`: compute stats, topTutores (withCount disciples, desc), sinTutorList; render Inertia `Gestor/Discipulado/Dashboard`
- [x] 2.5 Add `GET /gestor/Discipulado` → DiscipuladoController@dashboard, named `gestor.Discipulado.dashboard`, with `can:gestionar_Discipulado` middleware

## Phase 3: Frontend — Panel + Dashboard

- [x] 3.1 Add "Discipulado" expanded-panel card to `Personas/Index.tsx` (between spiritual and family sections): current tutor (name, cargo, time-since), "Sin tutor" state, last 3 historial rows (fecha, anterior, nuevo, cambiadoPor, motivo)
- [x] 3.2 Add inline tutor selector (mentores-filtered modal) + "Quitar tutor" confirmation dialog, gated by `gestionar_Discipulado` permission
- [x] 3.3 Wire tutor change/remove → PUT persona (existing endpoint), refresh panel via Inertia `onSuccess` → reload with `expand` param
- [x] 3.4 Create `Discipulado/Dashboard.tsx`: 4 stat cards (total, conTutor, sinTutor, tutoresActivos), Tailwind CSS bars for topTutores, sinTutor table (click row → `/gestor/personas?expand={id}`)

## Phase 4: Navigation, Permissions, Tests

- [x] 4.1 Add "Discipulado" nav item to `GestorLayout.tsx` (UserCheck icon, between Dashboard and Personas), gated by `can:gestionar_Discipulado`, route-aware active state
- [x] 4.2 Add `gestionar_Discipulado` perm to `RolesAndPermissionsSeeder` (31 total) + assign to admin (23 perms); update `test_seeder_assigns_permissions_to_admin_per_spec` expected list
- [x] 4.3 Update `RolesAndPermissionsSeederTest`: counts 30→31, admin 22→23; assert `gestionar_Discipulado` exists and admin has it; profesor/estudiante do NOT
- [x] 4.4 Run `./vendor/bin/pest` — verify zero regressions across all 50+ tests
