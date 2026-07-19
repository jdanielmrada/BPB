# Delta for Authorization

## MODIFIED Requirements

### Requirement: Route-Level Permission Enforcement

Every gestor route listed in the Permission-to-Route Map SHALL require its mapped permission via `->middleware('can:...')`. Requests from users lacking the required permission SHALL receive HTTP 403. The Permission-to-Route Map SHALL include these new entries:

| Permission | Routes Protected |
|---|---|
| `ver_eventos` | `gestor.eventos.index`, `.show` |
| `crear_eventos` | `gestor.eventos.create`, `.store` |
| `editar_eventos` | `gestor.eventos.edit`, `.update` |
| `eliminar_eventos` | `gestor.eventos.destroy`, `.restore` |

(Previously: eventos route group did not exist in the map; map had 23 entries — now 27 entries with 4 new)

#### Scenario: Authorized user accesses route with required permission

- **GIVEN** a user with role `admin` (has `ver_personas`)
- **WHEN** the user requests `GET /gestor/personas`
- **THEN** the response SHALL be HTTP 200

#### Scenario: Unauthorized user receives 403

- **GIVEN** a user with role `estudiante` (lacks `ver_personas`)
- **WHEN** the user requests `GET /gestor/personas`
- **THEN** the response SHALL be HTTP 403

#### Scenario: Unauthenticated user redirected to login

- **GIVEN** no authenticated session
- **WHEN** the user requests any `gestor.*` route
- **THEN** the response SHALL redirect to `/gestor/login`

---

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 30 permissions (no new permissions added — the 4 eventos permissions already exist) and assign them to roles per the Role-Permission Assignments table. The `superadmin` role SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL additionally receive `crear_eventos`, `editar_eventos`, and `eliminar_eventos` in addition to its existing 19 permissions, totaling 22. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: admin had 19 permissions (from ministerios module); ahora admin tiene 22 con las 3 nuevas de eventos)

#### Scenario: Fresh seed creates all 30 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 30 records
- **AND** admin SHALL have `ver_eventos`, `crear_eventos`, `editar_eventos`, `eliminar_eventos` as part of its 22 permissions
- **AND** `superadmin` SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

#### Scenario: Fresh seed grants admin full eventos access

- **GIVEN** an empty or reset database
- **WHEN** seeder runs
- **THEN** admin SHALL have `crear_eventos`, `editar_eventos`, `eliminar_eventos`
- **AND** admin SHALL have exactly 22 permissions total

#### Scenario: Re-running seeder preserves admin eventos perms

- **GIVEN** admin already has all 3 new eventos permissions
- **WHEN** the seeder runs again
- **THEN** no duplicate assignments SHALL be created
- **AND** admin SHALL still have exactly 22 permissions

## ADDED Requirements

### Requirement: Evento Route Authorization

All `gestor.eventos.*` routes SHALL enforce the permission-to-route mapping defined above. Admin SHALL have full CRUD access (all 4 permissions). Profesor and estudiante SHALL have read-only access (`ver_eventos` only — unchanged from current assignment). Superadmin SHALL bypass via `Gate::before`.

#### Scenario: Admin has full eventos CRUD access

- GIVEN a user with role `admin`
- WHEN the user requests any `gestor.eventos.*` route
- THEN the response SHALL be HTTP 200
- AND all CRUD actions (index, create, store, show, edit, update, destroy, restore) SHALL be accessible

#### Scenario: Profesor has read-only eventos access

- GIVEN a user with role `profesor` (has `ver_eventos` only)
- WHEN the user requests `GET /gestor/eventos` or `GET /gestor/eventos/{id}`
- THEN the response SHALL be HTTP 200
- AND requests to create, edit, or delete SHALL return HTTP 403

#### Scenario: Estudiante has read-only eventos access

- GIVEN a user with role `estudiante` (has `ver_eventos` only)
- WHEN the user requests `GET /gestor/eventos` or `GET /gestor/eventos/{id}`
- THEN the response SHALL be HTTP 200
- AND requests to create, edit, or delete SHALL return HTTP 403

#### Scenario: Superadmin bypasses all eventos permission checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any `gestor.eventos.*` route
- THEN access SHALL be granted via `Gate::before`
