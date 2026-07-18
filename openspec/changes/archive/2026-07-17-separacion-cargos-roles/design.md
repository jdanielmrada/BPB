# Design: Separación Cargos Eclesiásticos de Roles del Sistema

## Technical Approach

Rename Spatie roles, decouple `cargo` from role names, enforce role hierarchy, and add visual role badges. The change is predominantly string-level (rename + decouple) with one behavioral addition (hierarchy enforcement in `storeUser`/`updateUser`). No DB schema changes — only data migration on the `roles` table.

## Architecture Decisions

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Inline hierarchy in controller | Simpler, no new file. Harder to unit-test in isolation | Dedicated `app/Actions/EnforceRoleHierarchy.php` — testable, reusable |
| Spatie `Role::where()->update()` for migration | Safe, uses Eloquent, doesn't break guard_name. Idempotent via `firstOrCreate` check | ✅ Migration uses Spatie API, guarded by `where('name', $old)->exists()` before writing |
| Dynamic cargo validation: `Rule::in(CargosMentores::pluck(...))` | Needs a model. Alternative: `DB::table(...)` inline — simpler, no new file | Model `CargosMentores` — reusable across controllers, seeders |

### Decision: Hierarchy enforcement in Action class

**Choice**: `app/Actions/EnforceRoleHierarchy.php` with static method `handle(User $authUser, array $requestedRoles): void`
**Alternatives**: Inline in controller, custom FormRequest
**Rationale**: Action class is unit-testable without HTTP context, reusable across `storeUser`/`updateUser`. No existing Actions dir — this establishes the pattern.

### Decision: Migration idempotency via existence check

**Choice**: `Role::where('name', $old)->exists()` guard before each `update(['name' => $new])`
**Rationale**: `update` on 0 rows succeeds silently but at least doesn't fail. The guard makes intent explicit and logs. Re-running migration (e.g., in CI reset-db scenarios) must never error.

## Data Flow — Hierarchy Enforcement

```
storeUser/updateUser(request)
    │
    ├─ Extract requested roles from $validated['roles']
    │
    ├─ EnforceRoleHierarchy::handle(auth()->user(), requestedRoles)
    │       │
    │       ├─ Map auth user's roles to ranks via RANK_MAP
    │       ├─ Get highest auth rank (lowest number)
    │       ├─ Map requested roles to ranks
    │       ├─ Get best requested rank (lowest number)
    │       ├─ If auth rank === 1 (superadmin): return (bypass)
    │       └─ If auth rank >= best requested rank: throw HierarchyViolationException
    │              (caught in controller → 422 JSON or redirect)
    │
    └─ $user->syncRoles(requestedRoles)
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `database/migrations/2026_07_17_000000_rename_spatie_roles.php` | Create | Idempotent migration renaming 4 Spatie roles |
| `app/Actions/EnforceRoleHierarchy.php` | Create | Action class with static RANK_MAP and `handle()` method |
| `app/Models/CargosMentores.php` | Create | Eloquent model for `cargos_mentores` table |
| `app/Providers/AppServiceProvider.php` | Modify | `'Super Admin'` → `'superadmin'` in `Gate::before` |
| `app/Http/Controllers/Gestor/UsuarioGestorController.php` | Modify | Add hierarchy enforcement in `storeUser`/`updateUser`. Replace cargo validation with dynamic `Rule::in`. Replace `'Super Admin'` → `'superadmin'` in admin@bpb.com guards |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | Rename 4 role names (`Super Admin`→`superadmin`, `Pastor`→`admin`, `Líder`→`profesor`, `Estudiante`→`estudiante`) |
| `database/seeders/AdminUserSeeder.php` | Modify | Remove `cargo = 'Super Admin'` from persona. Assign role `'superadmin'` |
| `database/seeders/DemoDataSeeder.php` | Modify | `assignRole('Pastor')` → `assignRole('admin')` |
| `resources/js/pages/Gestor/Personas/Index.tsx` | Modify | Add `ROLE_COLORS` map, render role badges in desktop + mobile expanded panels |
| `tests/Feature/GateBeforeTest.php` | Modify | `'Super Admin'` → `'superadmin'`, `'Pastor'` → `'admin'` |
| `tests/Feature/UsuarioGestorControllerTest.php` | Modify | All role name strings. Cargo values stay as-is (cargo is independent). Add hierarchy enforcement tests |
| `tests/Feature/RouteAuthorizationTest.php` | Modify | All role name strings: `'Pastor'`→`'admin'`, `'Líder'`→`'profesor'`, `'Estudiante'`→`'estudiante'`, `'Super Admin'`→`'superadmin'` |
| `tests/Feature/RolesAndPermissionsSeederTest.php` | Modify | Role name strings |
| `tests/Feature/InertiaPermissionsTest.php` | Modify | Role name strings |
| `tests/Feature/DashboardTest.php` | Modify | Role name strings (if referenced) |

## Interfaces / Contracts

### RANK_MAP (EnforceRoleHierarchy.php)
```php
const RANK_MAP = [
    'superadmin' => 1,
    'admin'      => 2,
    'profesor'   => 3,
    'estudiante' => 4,
];
```

### HierarchyViolationException (inline or dedicated)
A domain exception thrown when hierarchy is violated. The controller catches it and returns 422 with translated message.

### Cargo validation (updateCargo)
```php
'cargo' => ['nullable', 'string', Rule::in(CargosMentores::pluck('cargo'))],
```

### ROLE_COLORS map (TypeScript)
```typescript
const ROLE_COLORS: Record<string, string> = {
    superadmin: 'bg-amber-100 text-amber-800',
    admin: 'bg-purple-100 text-purple-800',
    profesor: 'bg-blue-100 text-blue-800',
    estudiante: 'bg-slate-100 text-slate-800',
};
```

## Migration Details

### Up
```php
$mapping = [
    'Super Admin' => 'superadmin',
    'Pastor'       => 'admin',
    'Líder'        => 'profesor',
    'Estudiante'   => 'estudiante',
];
foreach ($mapping as $old => $new) {
    if (Role::where('name', $old)->exists()) {
        Role::where('name', $old)->update(['name' => $new]);
    }
}
```

### Down (rollback)
Reverse mapping: `array_flip($mapping)` with same guard.

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | `EnforceRoleHierarchy::handle` — all 7 hierarchy scenarios from spec | `pest` test with `TestBench` or plain PHPUnit |
| Integration | `Gate::before` uses `hasRole('superadmin')` | Existing `GateBeforeTest` updated |
| Integration | `storeUser`/`updateUser` rejects hierarchy violations with 422 | New tests in `UsuarioGestorControllerTest` |
| Integration | `updateCargo` accepts null and dynamic cargo values | Updated existing tests |
| Integration | Seeder creates roles with new names, admin user has `superadmin` | Updated `RolesAndPermissionsSeederTest` |
| Integration | All route authorization tests pass with renamed roles | String replacement in `RouteAuthorizationTest` |
| Frontend | Role badges render in both desktop and mobile views | Code inspection (no JS test runner per config) |

### New test cases required
- `test_admin_cannot_assign_superadmin_role`
- `test_admin_cannot_assign_admin_role`
- `test_admin_can_assign_profesor_role`
- `test_superadmin_can_assign_any_role`
- `test_update_cargo_with_null_value`
- `test_update_cargo_with_dynamic_mentor_value`
- `test_update_cargo_rejects_non_mentor_value`

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No data migration required beyond the role rename migration itself. Feature flag not needed — this is a rename, not a feature toggle. Rollback: reverse the migration and redeploy seeders.

## Open Questions

- [ ] Do `RolesAndPermissionsSeederTest`, `InertiaPermissionsTest`, or `DashboardTest` reference old role names? Must be verified during apply.
- [x] No JS test runner — badge rendering verified via code inspection only
