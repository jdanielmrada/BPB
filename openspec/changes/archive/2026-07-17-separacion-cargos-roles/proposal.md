# Proposal: Separar Cargos Eclesiásticos de Roles del Sistema

## Intent

Decouple ecclesiastical cargo (Pastor, Líder, Estudiante) from Spatie system roles. Today both share names by convention, creating ambiguity: a persona's `cargo` is a directory label, while a User's Spatie role controls permissions. Rename all 4 roles (Super Admin→superadmin, Pastor→admin, Líder→profesor, Estudiante→estudiante) so cargo and roles are visibly independent. Enforce role hierarchy so no user can grant a role equal to or higher than their own. Add colored role badges in the Personas directory and make cargo optional at persona creation.

## Scope

### In Scope
- Rename 4 Spatie roles to lowercase English names (`superadmin`, `admin`, `profesor`, `estudiante`)
- Migration to rename existing role records in `roles` table
- Update `RolesAndPermissionsSeeder`, `AdminUserSeeder`, `DemoDataSeeder` for new names
- Decouple `AdminUserSeeder`: remove `cargo = 'Super Admin'` from persona creation
- Make cargo optional in `updateCargo` validation (remove hardcoded role-name list, use dynamic `cargos_mentores` table)
- Role hierarchy enforcement in `storeUser`/`updateUser`: user cannot assign role ≥ their own rank
- `Gate::before`: `hasRole('Super Admin')` → `hasRole('superadmin')`
- Role badges with colors in Personas Index (desktop + mobile panels) using a `ROLE_COLORS` map
- Update all hardcoded `'Super Admin'`, `'Pastor'`, `'Líder'`, `'Estudiante'` string references in controllers, tests, seeders
- Update `authorization` spec for renamed roles

### Out of Scope
- Dynamic cargo CRUD (already exists via `cargos_mentores` table)
- New RoleForm UI for role hierarchy visualization
- Self-role deletion guard in `RoleController::destroy` (already implemented)

## Capabilities

### Modified Capabilities
- `authorization`: rename all role references (Super Admin→superadmin, Pastor→admin, Líder→profesor, Estudiante→estudiante); update Gate::before role check; add role-hierarchy enforcement requirement

## Approach

1. **Migration first**: create `rename_spatie_roles` migration using `Role::where('name', ...)->update(['name' => ...])` with guard_name retention
2. **Rename in seeders**: string swap in all 3 seeders; in `AdminUserSeeder`, remove `cargo = 'Super Admin'` from persona (cargo now independent)
3. **Gate::before**: single string change `'Super Admin'` → `'superadmin'`
4. **Role hierarchy**: define rank map `['superadmin' => 1, 'admin' => 2, 'profesor' => 3, 'estudiante' => 4]` in `UsuarioGestorController`; before `syncRoles`, validate `max(auth_user_roles.rank) < min(requested_roles.rank)` — reject with 422 if violated
5. **Cargo optional**: in `updateCargo`, replace hardcoded `in:Super Admin,...` with dynamic `Rule::in(CargosMentores::pluck('cargo'))`; `nullable` stays
6. **Role badges**: add `ROLE_COLORS` map in Index.tsx with brand colors (superadmin=amber, admin=purple, profesor=blue, estudiante=slate); render badges next to usuario indicator
7. **Tests**: string-replace role names in all existing tests; add `GateBeforeTest` cases for superadmin; add hierarchy enforcement tests

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `database/migrations/` | New | Migration to rename 4 roles |
| `database/seeders/` | Modified | Rename role strings, decouple cargo |
| `app/Providers/AppServiceProvider.php` | Modified | Gate::before string |
| `app/Http/Controllers/Gestor/UsuarioGestorController.php` | Modified | Hierarchy + dynamic cargo validation |
| `resources/js/pages/Gestor/Personas/Index.tsx` | Modified | Role badges + updated `getCargoBadge` |
| `tests/Feature/` | Modified | Rename all role strings, new hierarchy tests |
| `openspec/specs/authorization/spec.md` | Modified | Rename roles in spec |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Production role rename breaks existing user assignments | Low | Migration uses Spatie API (not raw SQL); tested in staging first |
| admin@bpb.com losing superadmin guard | Low | Hardcoded email check in controller preserves root protection |
| Dynamic role creation bypasses hierarchy | Low | Per-rank map in controller; any new role must be explicitly added to rank map |

## Rollback Plan

1. Reverse migration: `Role::where(...)->update(['name' => old_name])` for all 4 roles
2. Revert seeders and redeploy
3. Restore `Gate::before` to `hasRole('Super Admin')`

## Dependencies

- `spatie/laravel-permission` already installed and configured
- `cargos_mentores` dynamic table already seeded with default values

## Success Criteria

- [ ] All 4 Spatie roles renamed in DB via migration
- [ ] Seeder runs with new names and no cargo→role coupling
- [ ] `Gate::before` uses `hasRole('superadmin')`
- [ ] Admin cannot assign `superadmin` to any user
- [ ] Admin cannot assign `admin` to any user (same rank restriction)
- [ ] Cargo field accepts null and uses dynamic cargo list (not hardcoded role names)
- [ ] Role badges render in Personas directory with correct colors
- [ ] All existing tests pass with renamed role strings
- [ ] New tests verify hierarchy enforcement
