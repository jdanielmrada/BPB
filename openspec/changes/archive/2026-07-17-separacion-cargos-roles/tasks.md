# Tasks: Separar Cargos Eclesiásticos de Roles del Sistema

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 340–420 |
| 400-line budget risk | Medium |
| Chained PRs recommended | Yes |
| Suggested split | PR 1: Migration + Seeder rename → PR 2: Hierarchy + Cargo + Gate → PR 3: Frontend + Tests |
| Delivery strategy | ask-always |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Migration + seeder rename (no behavior change) | PR 1 | `./vendor/bin/pest --filter=RolesAndPermissionsSeederTest` | `php artisan db:seed --class=RolesAndPermissionsSeeder` | Reverse migration + revert seeder strings |
| 2 | Hierarchy enforcement + cargo optional + Gate::before | PR 2 | `./vendor/bin/pest --filter=EnforceRoleHierarchyTest` | `POST/PUT /gestor/personas/{id}/usuario` with role payloads | Revert controller + delete Action class |
| 3 | Frontend badges + test strings + integration | PR 3 | `./vendor/bin/pest` | `npm run build` + visual badge inspection | CSS/JS revert |

---

## Phase 1: Foundation — Migration + Model

- [x] 1.1 **RED**: Write `test_migration_is_idempotent` in a new MigrationTest — assert old role names exist, run migration, assert new names, re-run migration (no error)
- [x] 1.2 **GREEN**: Create `database/migrations/YYYY_MM_DD_HHMMSS_rename_spatie_roles.php` — idempotent rename via `Role::where('name', $old)->exists()` guard before `update(['name' => $new])`; `down()` with reverse mapping
- [x] 1.3 **GREEN**: Create `app/Models/CargosMentores.php` — Eloquent model (`protected $table = 'cargos_mentores'`)

## Phase 2: Seeder Role Rename

- [x] 2.1 **RED**: Update `RolesAndPermissionsSeederTest` — replace all `findByName('Super Admin'|'Pastor'|'Líder'|'Estudiante')` with new names; assertions should fail until seeder is updated
- [x] 2.2 **GREEN**: Update `RolesAndPermissionsSeeder.php` — rename 4 `firstOrCreate(['name' => ...])` to `superadmin`, `admin`, `profesor`, `estudiante`; keep permission assignments; add comment: superadmin gets zero explicit perms (Gate::before bypass)
- [x] 2.3 **GREEN**: Update `AdminUserSeeder.php` — remove `'cargo' => 'Super Admin'` from persona creation and fallback; `assignRole('superadmin')`

## Phase 3: Role Hierarchy + Cargo Optional

- [x] 3.1 **RED**: Create `tests/Feature/EnforceRoleHierarchyTest.php` — 7 hierarchy scenarios from spec: admin→profesor (ok), admin→admin (422), admin→superadmin (422), superadmin→any (ok), profesor→estudiante (ok), profesor→profesor (422), multi-role highest rank (422)
- [x] 3.2 **RED**: Update `UsuarioGestorControllerTest` — add `test_update_cargo_with_null_value`, `test_update_cargo_with_dynamic_mentor_value`, `test_update_cargo_rejects_non_mentor_value`
- [x] 3.3 **GREEN**: Create `app/Actions/EnforceRoleHierarchy.php` — static `RANK_MAP`, `handle(User $authUser, array $requestedRoles): void`; bypass superadmin (rank 1); throw `HierarchyViolationException` (422) on violation
- [x] 3.4 **GREEN**: Update `UsuarioGestorController.php` — call `EnforceRoleHierarchy::handle` in `storeUser` and `updateUser` before `syncRoles`; update admin@bpb.com guard: `'Super Admin'` → `'superadmin'` (4 occurrences); update `updateCargo` validation: replace `in:Super Admin,Pastor,...` with `Rule::in(CargosMentores::pluck('cargo'))`

## Phase 4: Auth Gate

- [x] 4.1 **RED**: Update `GateBeforeTest` — `'Super Admin'` → `'superadmin'`, `'Pastor'` → `'admin'`
- [x] 4.2 **GREEN**: Update `AppServiceProvider.php` — `hasRole('Super Admin')` → `hasRole('superadmin')`

## Phase 5: Frontend Badges + Role References

- [x] 5.1 **GREEN**: Update `Personas/Index.tsx` — add `ROLE_COLORS` map (superadmin=amber, admin=purple, profesor=blue, estudiante=slate); render role badges for `persona.user.roles` in desktop table AND mobile expanded panel; replace cargo-based `getCargoBadge` with role badges
- [x] 5.2 **GREEN**: Pass `cargos` prop from `PersonaController::index` (`DB::table('cargos_mentores')->pluck('cargo')`); update cargo modal `<select>` in Index.tsx (lines 849–853) to use dynamic cargos instead of hardcoded `<option>` list
- [x] 5.3 **GREEN**: Update `Roles/Index.tsx` — `'Super Admin'` → `'superadmin'` (5 occurrences: delete guard, badge, access text, actions hide, inalterable label)

## Phase 6: Remaining Test + Seeder Strings

- [x] 6.1 **GREEN**: Update `DemoDataSeeder.php` — `assignRole('Pastor')` → `assignRole('admin')` (×2); cargo fields stay (independent from roles)
- [x] 6.2 **GREEN**: Update `RouteAuthorizationTest.php` — all role strings: `'Pastor'`→`'admin'`, `'Líder'`→`'profesor'`, `'Estudiante'`→`'estudiante'`, `'Super Admin'`→`'superadmin'`
- [x] 6.3 **GREEN**: Update `InertiaPermissionsTest.php` — `assignRole('Pastor')` → `assignRole('admin')`
- [x] 6.4 **GREEN**: Update `UsuarioGestorControllerTest.php` — all role string references; cargo values in test assertions stay (cargo ≠ role)

## Phase 7: Integration & Verification

- [x] 7.1 **VERIFY**: `./vendor/bin/pest` (PHPUnit) — 60 SDD tests green. 24 pre-existing failures in Auth/Settings/DashboardTest are Breeze defaults that expect `/login`, `/dashboard`, `/settings/profile` which don't exist in this project's `/gestor/*` architecture.
- [x] 7.2 **VERIFY**: `php artisan db:seed --class=RolesAndPermissionsSeeder; php artisan db:seed --class=AdminUserSeeder` — no errors. Migration renamed existing roles in-place; DB now has `admin, estudiante, profesor, superadmin`. `admin@bpb.com` user has `superadmin` role.
- [x] 7.3 **VERIFY**: `npm run build` — successful, no TypeScript errors. `npx tsc --noEmit` clean.
- [x] 7.4 **VERIFY**: `php artisan route:list -v` — 18 `can:` middleware entries intact on gestor.* routes. Gate::before bypasses via `hasRole('superadmin')`.
- [x] 7.5 **VERIFY**: Code inspection — `ROLE_COLORS` map + `renderRoleBadges` helper present in `Personas/Index.tsx`. Role badges render in BOTH mobile card (line 339) AND desktop table (line 590). Cargo `<select>` (line ~855) renders dynamic cargos prop instead of hardcoded list.

## Phase 8: Review Fixes Round 1 (post-verify hardening)

- [x] 8.1 **CRITICAL — Guard superadmin rename/destroy**: `RoleController::update()` rejects renaming `'superadmin'`; `RoleController::destroy()` rejects deleting it. Prevents universal Gate::before lockout.
- [x] 8.2 **CRITICAL — Superadmin Inertia permissions**: `HandleInertiaRequests::share()` now returns `Permission::all()->pluck('name')` when user has `'superadmin'` role, so frontend gates like `canManageCargos` evaluate true.
- [x] 8.3 **WARNING — EnforceRoleHierarchy message**: tracks the role name corresponding to `$bestRequestedRank` and uses it in the violation message (no longer shows `$requestedRoles[0]` which is just array order).
- [x] 8.4 **WARNING — Test method names**: `test_seeder_assigns_permissions_to_pastor_per_spec` → `..._admin_per_spec`; `..._lider_...` → `..._profesor_...`.
- [x] 8.5 **WARNING — DemoDataSeeder cargo validity**: added `'Estudiante'` to the `cargos_mentores` seeder migration so Sofia's `cargo='Estudiante'` is a valid value.
- [x] 8.6 **WARNING — Migration collision guard**: `2026_07_17_000000_rename_spatie_roles::up()` checks if the new canonical name already exists; if so, deletes the legacy row instead of crashing on the unique constraint.
- [x] 8.7 **VERIFY**: `./vendor/bin/phpunit` — 60/60 SDD tests pass; 24 pre-existing Breeze-default failures remain.
