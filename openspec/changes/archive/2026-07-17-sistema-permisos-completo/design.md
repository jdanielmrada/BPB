# Design: Sistema de Permisos Completo

## Technical Approach

Add `Gate::before` in `AppServiceProvider` for Super Admin universal bypass, apply granular `can:` middleware to all gestor routes, expand seeder to 24 permissions, and update React frontend with the new "Administración del Sistema" category. Remove hardcoded `hasRole('Super Admin')` from `UsuarioGestorController@updateCargo` — the Gate handles authorization; `admin@bpb.com` email-based business rules remain.

## Architecture Decisions

### Decision: Route Structure — Resource Decomposition

| Option | Tradeoff | Decision |
|--------|----------|----------|
| `Route::resource` + controller-level `authorize()` | Clean route file, but mixes auth logic into controllers. Policies deferred. | Rejected |
| Break resource routes per permission with `can:` middleware | Verbose route file, but authorization visible in one place and enforceable at framework level. | **Chosen** |

**Rationale**: `can:` middleware fails at the framework edge (returning 403), never entering the controller. This aligns with the spec requirement for route-level enforcement. `Route::resource` is replaced with explicit `Route::get/post/put/delete` definitions grouped by permission.

### Decision: Super Admin Permission Assignment

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Assign all 24 permissions explicitly to Super Admin role | Redundant — Gate::before already returns `true`. Seeder noise. | Rejected |
| No explicit assignment; Gate::before handles everything | Clean, single source of truth. | **Chosen** |

**Rationale**: `Gate::before` returning `true` short-circuits ALL gate checks. Explicit permission assignments are pointless overhead and create confusion when someone sees Super Admin has permissions but the code ignores them.

### Decision: Frontend isSuperAdmin Replacement

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Remove guard entirely, show buttons to everyone | Poor UX — users see buttons that 403 | Rejected |
| Share `auth.user.permissions` via Inertia, check `can:` in React | Best UX, leverages Spatie's `HasRoles.getAllPermissions()`. Requires HandleInertiaRequests middleware update. | **Chosen** |

## Data Flow

```
Request → auth middleware → Gate::before (Super Admin? → true)
                                ↓ (null — continue)
                           can: middleware (has permission? → pass)
                                ↓ (no → 403)
                           Controller → Response
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `app/Providers/AppServiceProvider.php` | Modify | Add `Gate::before` in `boot()` |
| `routes/web.php` | Modify | Replace `Route::resource('personas')` and `Route::resource('roles')` with individual routes + `can:` middleware. Add `can:` to cargo/user routes. |
| `app/Http/Controllers/Gestor/UsuarioGestorController.php` | Modify | Remove `hasRole('Super Admin')` in `updateCargo` (line 20-22). Keep `admin@bpb.com` email checks. |
| `app/Http/Middleware/HandleInertiaRequests.php` | Modify | Share `auth.user.permissions` (pluck `name`) for frontend `can:` checks |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | Add 5 new permissions. Update Pastor/Líder/Estudiante assignments per spec. Super Admin gets NO explicit permissions. |
| `resources/js/pages/Gestor/Roles/Partials/RoleForm.tsx` | Modify | Add 6th category "Administración del Sistema" with the 5 new permissions |
| `resources/js/pages/Gestor/Personas/Index.tsx` | Modify | Replace `isSuperAdmin` with `usePage().props.auth.user.permissions.includes('gestionar_cargos')` for cargo button gating |

## Interfaces / Contracts

**Gate::before signature:**
```php
use Illuminate\Support\Facades\Gate;

Gate::before(function ($user) {
    return $user->hasRole('Super Admin') ? true : null;
});
```

**Route pattern (example — personas index/show):**
```php
Route::middleware(['auth', 'can:ver_personas'])->group(function () {
    Route::get('/personas', [PersonaController::class, 'index'])->name('personas.index');
    Route::get('/personas/{persona}', [PersonaController::class, 'show'])->name('personas.show');
});
```

**Inertia shared permissions:**
```php
// HandleInertiaRequests::share()
'auth.user.permissions' => fn () => auth()->check()
    ? auth()->user()->getAllPermissions()->pluck('name')
    : [],
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | Gate::before returns true for Super Admin, null otherwise | Pest test with mocked roles |
| Integration | Each route returns 200 (authorized) or 403 (unauthorized) | Pest HTTP tests. Create user with specific role, assert response status. |
| Integration | Seeder creates exactly 24 permissions, idempotent on re-run | Pest with `RefreshDatabase`. Assert counts, re-run and assert no duplicates. |
| Integration | `admin@bpb.com` email protections survive after removing `hasRole()` | Pest: assert 403/redirect when modifying root user cargo/email. |

## Threat Matrix

N/A — no routing (shell/path), shell command, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary. The change adds HTTP-level authorization middleware within Laravel's framework, not filesystem/process routing.

## Migration / Rollout

1. Deploy code changes
2. Run `php artisan db:seed --class=RolesAndPermissionsSeeder` to create new permissions and update assignments
3. No database migration required — `firstOrCreate` is idempotent
4. Rollback: revert `routes/web.php` (remove `can:`), comment `Gate::before`, restore `hasRole()` in `updateCargo`

## Open Questions

- [ ] Should Super Admin role get explicit `syncPermissions` in seeder for audit trail, even though Gate ignores them? (Current design: no — cleaner single source of truth)
