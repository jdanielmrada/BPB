# Tasks: Sistema de Permisos Completo

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 310–360 |
| 400-line budget risk | Medium |
| Chained PRs recommended | Yes |
| Delivery strategy | exception-ok (single PR ~350 lines, maintainer-approved) |

Decision needed before apply: Yes (resolved with exception-ok)
Chained PRs recommended: Yes (delivered as work-unit commits within single PR)
Chain strategy: pending
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Gate::before + 24-perm seeder | PR 1 | `php artisan test --filter="GateBefore\|RolesAndPermissionsSeeder"` | `php artisan db:seed --class=RolesAndPermissionsSeeder` | Revert AppServiceProvider + re-seed old seeder |
| 2 | Routes + Inertia + Controller cleanup | PR 2 | `php artisan test --filter="RouteAuthorization\|InertiaPermissions\|UsuarioGestor"` | `php artisan route:list` + browser login as Pastor: 200 on /gestor/personas, 403 on /gestor/roles | Revert routes/web.php, HandleInertiaRequests, UsuarioGestorController |
| 3 | Frontend RoleForm + Personas Index | PR 3 | `npm run test -- --testPathPattern="RoleForm\|Personas"` | Visit /gestor/roles/create as Super Admin, verify 6 categories, 24 perms, no "No sembrado" badges | Revert RoleForm.tsx, Personas/Index.tsx |

> Note: The project does NOT have a frontend test runner configured (no `test` script in package.json, no Vitest/Jest setup). Phases 6 and 7 are implemented as code-only changes verified by manual inspection of the component logic, not by automated tests.

---

## Phase 1: Foundation — Gate::before

- [x] 1.1 RED: `tests/Feature/GateBeforeTest.php` — Super Admin user returns `true`, Pastor user returns `null` from Gate::before
- [x] 1.2 GREEN: Add `Gate::before(fn ($user) => $user->hasRole('Super Admin') ? true : null)` to `AppServiceProvider::boot()`. Import `Illuminate\Support\Facades\Gate`.
- [x] 1.3 Verify: `php artisan test --filter=GateBeforeTest` (3 tests passing)

## Phase 2: Data — Seeder Expansion

- [x] 2.1 RED: `tests/Feature/RolesAndPermissionsSeederTest.php` — seed creates 24 perms, re-seed is idempotent (no duplicates), role assignments match spec
- [x] 2.2 GREEN: `database/seeders/RolesAndPermissionsSeeder.php` — add `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`, `gestionar_roles`, `ver_dashboard`. Update Pastor (+`ver_dashboard`, +`gestionar_cargos`), Líder (+`ver_dashboard`). Super Admin gets NO explicit assignments.
- [x] 2.3 Verify: `php artisan test --filter=RolesAndPermissionsSeederTest` (7 tests passing)

## Phase 3: Backend — Inertia Permission Sharing

- [x] 3.1 RED: `tests/Feature/InertiaPermissionsTest.php` — `auth.user.permissions` present for authenticated user, empty array for guest
- [x] 3.2 GREEN: Add `'permissions' => fn () => auth()->check() ? auth()->user()->getAllPermissions()->pluck('name') : []` inside `auth.user` array in `HandleInertiaRequests::share()`
- [x] 3.3 Verify: `php artisan test --filter=InertiaPermissionsTest` (3 tests passing)

## Phase 4: Backend — Route-Level Authorization

- [x] 4.1 RED: `tests/Feature/RouteAuthorizationTest.php` — per permission group: authorized=200, unauthorized=403, guest=redirect to login. Cover personas CRUD, cargo/usuario routes, roles CRUD, dashboard.
- [x] 4.2 GREEN: `routes/web.php` — decompose `Route::resource('personas')` and `Route::resource('roles')` into individual `Route::get/post/put/delete` grouped by `can:` middleware per the Permission-to-Route Map. Add `can:ver_dashboard` to dashboard route. Add `can:` to cargo/usuario routes. Leave auth/password routes unprotected.
- [x] 4.3 Verify: `php artisan test --filter=RouteAuthorizationTest` (25 tests passing)
- [x] 4.4 Audit: `php artisan route:list -v` confirms `can:` middleware on every gestor route in the spec map (18 `can:` entries)

## Phase 5: Backend — Controller Cleanup

- [x] 5.1 RED: `tests/Feature/UsuarioGestorControllerTest.php` — updateCargo succeeds without `hasRole('Super Admin')` (Gate handles it), admin@bpb.com email protection still blocks cargo change
- [x] 5.2 GREEN: Remove `hasRole('Super Admin')` check (lines 19–22) from `UsuarioGestorController::updateCargo()`. Keep `admin@bpb.com` email guard intact. Remove hardcoded `$role->name === 'Super Admin'` checks from `RoleController::edit/update/destroy`; keep self-role deletion protection.
- [x] 5.3 Verify: `php artisan test --filter=UsuarioGestorControllerTest` (4 tests passing)

## Phase 6: Frontend — RoleForm Permissions UI

- [x] 6.1 RED: React test — (BLOCKED: no frontend test runner in project; verification by code inspection)
- [x] 6.2 GREEN: `resources/js/pages/Gestor/Roles/Partials/RoleForm.tsx` — added 6th category "Administración del Sistema" (color `border-slate-200`) containing `gestionar_roles`, `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`, `ver_dashboard`. After seeding all 24 perms exist in DB, so `!exists` badges disappear naturally.
- [ ] 6.3 Verify: `npm run test` — N/A (no frontend test script configured; verified by code inspection)

## Phase 7: Frontend — Personas Index Permissions Gating

- [x] 7.1 RED: React test — (BLOCKED: no frontend test runner in project; verification by code inspection)
- [x] 7.2 GREEN: `resources/js/pages/Gestor/Personas/Index.tsx` — replaced `isSuperAdmin` (line 78) with `canManageCargos = currentUser?.permissions?.includes('gestionar_cargos')`. Replaced both usages (mobile view at line 325, desktop view at line 592) with `canManageCargos`.
- [ ] 7.3 Verify: `npm run test` — N/A (no frontend test script configured; verified by code inspection)

## Phase 8: Final Integration

- [x] 8.1 Full suite: `php artisan test` — 42/42 SDD tests passing; 24 pre-existing auth/settings/dashboard tests fail (unrelated to this change — they expect standard Laravel routes like `/login` and `/dashboard` that don't exist in this `/gestor`-namespaced project)
- [x] 8.2 Seed verification: `php artisan db:seed --class=RolesAndPermissionsSeeder` — no errors, 24 perms in DB, 4 roles created
- [x] 8.3 Route audit: `php artisan route:list -v` — 18 `can:` middleware entries across gestor routes per spec map
