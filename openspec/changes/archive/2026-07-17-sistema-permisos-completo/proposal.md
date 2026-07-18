# Proposal: Sistema de Permisos Completo

## Intent

Las 19 capacidades definidas en `RolesAndPermissionsSeeder` existen nominalmente pero **nunca se verifican en runtime**. La única protección real es `auth` middleware. Esto deja expuestas operaciones sensibles (CRUD de personas, gestión de usuarios, roles) a cualquier usuario autenticado. No existe `Gate::before` para Super Admin, ni Policies, ni llamadas a `$this->authorize()`.

## Scope

### In Scope
- Agregar `Gate::before` en `AppServiceProvider` — acceso universal para Super Admin
- Aplicar `->middleware('can:...')` a todas las rutas `gestor.*` existentes (personas CRUD, roles CRUD, dashboard, cambio de contraseña, acciones de usuario/cargo)
- Crear 3 nuevos permisos granulares para Personas: `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`
- Crear 2 permisos administrativos: `gestionar_roles`, `ver_dashboard`
- Actualizar `RolesAndPermissionsSeeder`: sembrar los 24 permisos (19 existentes + 5 nuevos) con asignaciones por rol
- Actualizar `RoleForm.tsx`: nueva categoría "Administración del Sistema" reflejando los permisos nuevos
- Reemplazar `hasRole('Super Admin')` hardcodeado en `updateCargo` por `Gate::before`

### Out of Scope
- Controladores para Familias, Ministerios, AFI Admin, Eventos Admin (no existen)
- Políticas (Policies) por modelo — se difieren a cambio futuro
- Protección de rutas públicas (`/`, `/afi`, `/eventos`)

## Capabilities

### New Capabilities
- `sistema-permisos`: autorización granular Spatie sobre todas las rutas gestor. Define 24 permisos, asignaciones por rol, y `Gate::before` para Super Admin.

### Modified Capabilities
- None (no existen specs previas de permisos)

## Approach

1. **`AppServiceProvider::boot()`**: `Gate::before(fn ($user) => $user->hasRole('Super Admin') ? true : null)`
2. **Rutas**: Aplicar `can:` middleware por ruta — `can:ver_personas`, `can:crear_personas`, etc. Agrupar rutas de rol bajo `can:gestionar_roles`.
3. **Seeder**: Expandir a 24 permisos. Asignar lógica existente + nuevos permisos a Super Admin. Quitar `hasRole()` hardcodeado de `updateCargo`.
4. **Frontend**: Agregar categoría "Administración del Sistema" con `gestionar_roles`, `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`, `ver_dashboard`. Los badges "No sembrado" desaparecen al sembrar todos los permisos.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/Providers/AppServiceProvider.php` | Modified | `Gate::before` para Super Admin |
| `routes/web.php` | Modified | Middleware `can:` en grupo `gestor.*` |
| `app/Http/Controllers/Gestor/UsuarioGestorController.php` | Modified | Remover `hasRole()` hardcodeado |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modified | 24 permisos, asignaciones actualizadas |
| `resources/js/pages/Gestor/Roles/Partials/RoleForm.tsx` | Modified | Nueva categoría Admin, remover `exists` check |
| `resources/js/pages/Gestor/Personas/Index.tsx` | Modified | `isSuperAdmin` ya no necesario para gating de UI de cargo |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Usuarios existentes pierden acceso a rutas que usaban | Medium | Verificar roles existentes en DB antes de deploy; seedear asignaciones correctas |
| Permisos nuevos no asignados a roles existentes | Medium | El seeder actualizado asigna todos los nuevos a Super Admin; documentar migración manual para otros roles |

## Rollback Plan

Revertir `routes/web.php` a versión sin `can:` middleware. Comentar `Gate::before`. Restaurar `hasRole()` en `updateCargo`. El seeder es idempotente (`firstOrCreate`) — no requiere rollback de datos.

## Dependencies

- `spatie/laravel-permission` ya instalado y configurado
- `php artisan db:seed --class=RolesAndPermissionsSeeder` debe ejecutarse en deploy

## Success Criteria

- [ ] Super Admin accede a toda ruta `gestor.*` sin denegación
- [ ] Usuario sin permisos recibe 403 en rutas protegidas
- [ ] `php artisan route:list` muestra middleware `can:` en cada ruta gestor
- [ ] RoleForm muestra todos los permisos sin badges "No sembrado"
- [ ] `updateCargo` funciona sin `hasRole()` hardcodeado en el controlador
