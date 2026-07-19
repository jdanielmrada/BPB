# Authorization Specification — Delta

## MODIFIED Requirements

### Requirement: Permission-to-Route Map

The Permission-to-Route Map SHALL include these new entries:

| Permission | Routes Protected |
|---|---|
| `ver_ministerios` | `gestor.ministerios.index`, `.show` |
| `crear_ministerios` | `gestor.ministerios.create`, `.store` |
| `editar_ministerios` | `gestor.ministerios.edit`, `.update` |
| `eliminar_ministerios` | `gestor.ministerios.destroy` |

All ministerio routes in `routes/web.php` SHALL enforce their mapped permission via `->middleware('can:...')`.

#### Scenario: Admin has full ministerio access

- **GIVEN** a user with role `admin` (has all 4 ministerio permissions)
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 200
- **AND** all CRUD actions (index, create, store, show, edit, update, destroy) SHALL be accessible

#### Scenario: Profesor has no ministerio access

- **GIVEN** a user with role `profesor` (lacks all ministerio permissions)
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 403

#### Scenario: Estudiante receives 403 on all ministerio routes

- **GIVEN** a user with role `estudiante`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses all ministerio permission checks

- **GIVEN** a user with role `superadmin`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** access SHALL be granted via `Gate::before`

---

### Requirement: Role-Permission Assignments

The admin role SHALL additionally receive `crear_ministerios`, `editar_ministerios`, and `eliminar_ministerios` in addition to its existing `ver_ministerios`. Total admin permissions SHALL increase from 15 to 18. `superadmin` bypass remains unchanged. `profesor` and `estudiante` SHALL NOT receive any ministerio permissions.

The Role-Permission Assignments table for admin SHALL be updated to:

| Role | Permissions |
|---|---|
| admin | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias`, `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`, `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos` |

#### Scenario: Fresh seed grants admin full ministerio access

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** admin SHALL have `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`
- **AND** admin SHALL have exactly 18 permissions total

#### Scenario: Re-running seeder preserves admin ministerio perms

- **GIVEN** admin already has all 4 ministerio permissions
- **WHEN** the seeder runs again
- **THEN** no duplicate assignments SHALL be created
- **AND** admin SHALL still have exactly 18 permissions

---

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL continue creating exactly 26 permissions (no new permissions added — ministerio perms already exist). Admin's permission count SHALL increase from 15 to 18. The seeder SHALL remain idempotent via `firstOrCreate` and `syncPermissions`.

(Previously: admin had 15 permissions; ahora tiene 18)

#### Scenario: Fresh seed creates all 26 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 26 records
- **AND** admin SHALL have 18 permissions including `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`
- **AND** `superadmin` SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

---

### Requirement: Ministerio Route Authorization

All `gestor.ministerios.*` routes SHALL enforce the permission-to-route mapping defined above. Admin SHALL have full access (all 4 permissions); profesor and estudiante SHALL receive HTTP 403 for all ministerio routes.

#### Scenario: Admin has full ministerio access

- **GIVEN** a user with role `admin`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 200

#### Scenario: Profesor receives 403 on all ministerio routes

- **GIVEN** a user with role `profesor`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 403

#### Scenario: Estudiante receives 403 on all ministerio routes

- **GIVEN** a user with role `estudiante`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses all ministerio permission checks

- **GIVEN** a user with role `superadmin`
- **WHEN** the user requests any `gestor.ministerios.*` route
- **THEN** access SHALL be granted via `Gate::before` regardless of explicit permission assignments
