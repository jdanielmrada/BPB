# Authorization Specification

## Purpose

Granular Spatie permission enforcement across all `gestor.*` routes with superadmin universal bypass via `Gate::before`.

## Permission-to-Route Map

| Permission | Routes Protected |
|---|---|
| `ver_personas` | `gestor.personas.index`, `.show` |
| `crear_personas` | `gestor.personas.create`, `.store` |
| `editar_personas` | `gestor.personas.edit`, `.update` |
| `eliminar_personas` | `gestor.personas.destroy` |
| `gestionar_cargos` | `gestor.personas.cargo.update` |
| `gestionar_usuarios` | `gestor.personas.usuario.store`, `.usuario.update` |
| `alternar_acceso` | `gestor.personas.usuario.toggle` |
| `gestionar_roles` | `gestor.roles.index`, `.create`, `.store`, `.edit`, `.update`, `.destroy` |
| `ver_dashboard` | `gestor.dashboard` |
| `ver_familias` | `gestor.familias.index`, `.show` |
| `crear_familias` | `gestor.familias.create`, `.store` |
| `editar_familias` | `gestor.familias.edit`, `.update` |
| `eliminar_familias` | `gestor.familias.destroy` |
| `ver_ministerios` | `gestor.ministerios.index`, `.show` |
| `crear_ministerios` | `gestor.ministerios.create`, `.store` |
| `editar_ministerios` | `gestor.ministerios.edit`, `.update` |
| `eliminar_ministerios` | `gestor.ministerios.destroy` |
| `ver_afi` | `gestor.cohortes.index`, `.show` |
| `inscribir_estudiante` | `gestor.afi-estudiantes.*` |
| `evaluar_proyecto` | `gestor.proyectos.*` |
| `gestionar_niveles` | `gestor.niveles.*` |
| `gestionar_modulos` | `gestor.modulos.*` |

Auth routes (`login`, `logout`, `password.cambiar`, `password.update`) and public routes (`/`, `/afi`, `/eventos`) SHALL NOT require permissions.

## Role-Permission Assignments

| Role | Permissions |
|---|---|
| superadmin | All 26 (bypass via `Gate::before`, no explicit assignment needed) |
| admin | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias`, `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`, `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos` |
| profesor | `ver_personas`, `ver_familias`, `ver_afi`, `ver_eventos`, `ver_dashboard` |
| estudiante | `ver_afi`, `ver_eventos` |

## Requirements

### Requirement: Super Admin Universal Access

The system SHALL grant unrestricted access to ALL `gestor.*` routes for any user with the `superadmin` role, evaluated BEFORE route-level permission checks via `Gate::before` calling `hasRole('superadmin')`.
(Previously: role named `Super Admin`; gate checked `hasRole('Super Admin')`)

#### Scenario: superadmin accesses any gestor route

- **GIVEN** a user authenticated with role `superadmin`
- **WHEN** the user requests ANY `gestor.*` route
- **THEN** the request SHALL be authorized regardless of assigned permissions
- **AND** no 403 response SHALL be returned

#### Scenario: Gate::before returns null for non-superadmin

- **GIVEN** a user authenticated with role `admin`
- **WHEN** `Gate::before` evaluates the user
- **THEN** the gate SHALL return `null`, allowing route-level `can:` middleware to proceed

---

### Requirement: Route-Level Permission Enforcement

Every gestor route listed in the Permission-to-Route Map SHALL require its mapped permission via `->middleware('can:...')`. Requests from users lacking the required permission SHALL receive HTTP 403.
(Previously: scenarios referenced `Pastor`, `Estudiante` — now `admin`, `estudiante`)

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

### Requirement: Niveles and Módulos Route Protection

The Permission-to-Route Map SHALL include these new entries:

| Permission | Routes Protected |
|---|---|
| `gestionar_niveles` | `gestor.niveles.*` |
| `gestionar_modulos` | `gestor.modulos.*` |

All `gestor.niveles.*` routes SHALL require `can:gestionar_niveles`. All `gestor.modulos.*` routes SHALL require `can:gestionar_modulos`.

#### Scenario: gestionar_niveles gates nivel routes

- GIVEN a user without `gestionar_niveles`
- WHEN the user requests any `gestor.niveles.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: gestionar_modulos gates módulo routes

- GIVEN a user without `gestionar_modulos`
- WHEN the user requests any `gestor.modulos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses new route checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any `gestor.niveles.*` or `gestor.modulos.*` route
- THEN access SHALL be granted via `Gate::before`

### Requirement: Persona Search Route Authorization

The persona search endpoint `GET /gestor/personas/search` SHALL require gestor authentication but SHALL NOT require a specific permission — any authenticated gestor user MAY access it.

#### Scenario: Any authenticated gestor user can search

- GIVEN a user with role `estudiante` (has basic gestor access)
- WHEN the user requests `GET /gestor/personas/search?q=Juan`
- THEN the response SHALL be HTTP 200

#### Scenario: Unauthenticated request is rejected

- GIVEN no authenticated session
- WHEN the user requests the search endpoint
- THEN the response SHALL redirect to login or return HTTP 401

---

### Requirement: AFI Route Permission Mapping

The Permission-to-Route Map SHALL include these entries:

| Permission | Routes Protected |
|---|---|
| `ver_afi` | `gestor.cohortes.index`, `.show` |
| `inscribir_estudiante` | `gestor.afi-estudiantes.*` |
| `evaluar_proyecto` | `gestor.proyectos.*` |
| `gestionar_niveles` | `gestor.niveles.*` |
| `gestionar_modulos` | `gestor.modulos.*` |

`ver_afi` (already seeded and assigned) now SHALL grant read-only access to cohortes. `inscribir_estudiante` and `evaluar_proyecto` (already seeded, previously unassigned) now SHALL protect their respective route groups. `gestionar_niveles` and `gestionar_modulos` SHALL protect their respective route groups and SHALL be assigned to the `admin` role.
(Previously: AFI mapping had 3 entries; gestionar_niveles and gestionar_modulos did not exist)

#### Scenario: ver_afi grants read-only cohortes access

- GIVEN a user with `ver_afi`
- WHEN the user requests `GET /gestor/cohortes` or `GET /gestor/cohortes/{id}`
- THEN the response SHALL be HTTP 200
- AND requests to create, edit, or delete SHALL receive HTTP 403

#### Scenario: inscribir_estudiante gates enrollment routes

- GIVEN a user without `inscribir_estudiante`
- WHEN the user requests any `gestor.afi-estudiantes.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: evaluar_proyecto gates project routes

- GIVEN a user without `evaluar_proyecto`
- WHEN the user requests any `gestor.proyectos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: gestionar_niveles gates level routes

- GIVEN a user without `gestionar_niveles`
- WHEN the user requests any `gestor.niveles.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: gestionar_modulos gates module routes

- GIVEN a user without `gestionar_modulos`
- WHEN the user requests any `gestor.modulos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses all new AFI route checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any new AFI route (`gestor.cohortes.*`, `gestor.afi-estudiantes.*`, `gestor.proyectos.*`, `gestor.niveles.*`, `gestor.modulos.*`)
- THEN access SHALL be granted via `Gate::before` regardless of explicit permission assignments

---

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 26 permissions (no new permissions added — ministerio permissions already exist) and assign them to roles per the Role-Permission Assignments table. The `superadmin` role SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL additionally receive `crear_ministerios`, `editar_ministerios`, and `eliminar_ministerios` in addition to its existing 16 permissions. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: admin had 16 permissions (from niveles/modulos module); ahora admin tiene 19 con las 3 nuevas de ministerio)

#### Scenario: Fresh seed creates all 26 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 26 records
- **AND** admin SHALL have `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios` as part of its 19 permissions
- **AND** `superadmin` SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

#### Scenario: Fresh seed grants admin full ministerio access

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** admin SHALL have `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`
- **AND** admin SHALL have exactly 19 permissions total

#### Scenario: Re-running seeder preserves admin ministerio perms

- **GIVEN** admin already has all 4 ministerio permissions
- **WHEN** the seeder runs again
- **THEN** no duplicate assignments SHALL be created
- **AND** admin SHALL still have exactly 19 permissions

---

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display all permissions grouped in categories including an "AFI" category. The AFI category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: AFI category had 3 permissions: ver_afi, inscribir_estudiante, evaluar_proyecto)

#### Scenario: Role creation form shows all permissions

- **GIVEN** superadmin accesses `GET /gestor/roles/create`
- **WHEN** the RoleForm renders
- **THEN** the "AFI" category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`
- **AND** no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- **GIVEN** a user without `gestionar_roles`
- **WHEN** the user requests any `gestor.roles.*` route
- **THEN** the response SHALL be HTTP 403

---

### Requirement: Role Hierarchy Enforcement

The system SHALL prevent any user from assigning a system role equal to or higher than their own highest role rank. Rank order: `superadmin`(1), `admin`(2), `profesor`(3), `estudiante`(4) — lower rank number = higher privilege. Users with multiple roles SHALL use their highest-privilege rank for comparison.

#### Scenario: admin assigns profesor — allowed

- **GIVEN** a user with highest role `admin` (rank 2)
- **WHEN** the user assigns role `profesor` (rank 3) to another user
- **THEN** the operation SHALL succeed (2 < 3)

#### Scenario: admin assigns admin — rejected

- **GIVEN** a user with highest role `admin` (rank 2)
- **WHEN** the user attempts to assign role `admin` (rank 2)
- **THEN** the system SHALL respond HTTP 422

#### Scenario: admin assigns superadmin — rejected

- **GIVEN** a user with highest role `admin` (rank 2)
- **WHEN** the user attempts to assign role `superadmin` (rank 1)
- **THEN** the system SHALL respond HTTP 422

#### Scenario: superadmin assigns any role — always allowed

- **GIVEN** a user with role `superadmin` (rank 1)
- **WHEN** the user assigns any system role
- **THEN** the operation SHALL succeed

#### Scenario: profesor assigns estudiante — allowed

- **GIVEN** a user with highest role `profesor` (rank 3)
- **WHEN** the user assigns role `estudiante` (rank 4)
- **THEN** the operation SHALL succeed (3 < 4)

#### Scenario: profesor assigns profesor — rejected

- **GIVEN** a user with highest role `profesor` (rank 3)
- **WHEN** the user attempts to assign role `profesor` (rank 3)
- **THEN** the system SHALL respond HTTP 422

#### Scenario: Multi-role user uses highest rank

- **GIVEN** a user with roles `admin` (rank 2) and `profesor` (rank 3)
- **WHEN** the user attempts to assign role `admin` (rank 2) to another user
- **THEN** the system SHALL respond HTTP 422 (highest rank is 2, equal to target)

---

### Requirement: Cargo Eclesiastico Optional

The system SHALL allow persona creation and updates without an ecclesiastical cargo. The `cargo` field SHALL accept `null`. Cargo validation SHALL use the dynamic `cargos_mentores` table values instead of hardcoded role-name strings.

#### Scenario: Create persona without cargo

- **GIVEN** a valid persona request omitting the `cargo` field
- **WHEN** the persona is created
- **THEN** the persona SHALL be persisted with `cargo` set to `null`

#### Scenario: Update persona cargo to null

- **GIVEN** a persona with an existing cargo
- **WHEN** the cargo is updated with value `null`
- **THEN** the persona's `cargo` SHALL be set to `null`

#### Scenario: Update cargo to valid dynamic value

- **GIVEN** a persona and a value present in the `cargos_mentores` table
- **WHEN** the cargo is updated to that value
- **THEN** the cargo SHALL be updated successfully

#### Scenario: Cargo validation uses cargos_mentores table

- **GIVEN** cargo validation rules execute
- **WHEN** validating a cargo value
- **THEN** valid values SHALL be drawn from `cargos_mentores.cargo` column
- **AND** hardcoded role names SHALL NOT appear in the validation rule

---

### Requirement: Role Badges in Personas Directory

The Personas Index SHALL display colored badges for each system role assigned to a persona's user account. Color map: `superadmin`=amber, `admin`=purple, `profesor`=blue, `estudiante`=slate. Unknown roles SHALL render with a gray fallback badge.

#### Scenario: Persona with admin user role

- **GIVEN** a persona whose associated user has role `admin`
- **WHEN** the Personas Index renders
- **THEN** a purple badge labeled "admin" SHALL be visible

#### Scenario: Persona with multiple roles

- **GIVEN** a persona whose user has roles `admin` and `profesor`
- **WHEN** the Personas Index renders
- **THEN** a purple "admin" badge AND a blue "profesor" badge SHALL be visible

#### Scenario: Persona without user account

- **GIVEN** a persona with no associated user
- **WHEN** the Personas Index renders
- **THEN** no role badges SHALL be displayed

#### Scenario: Unknown role — gray fallback

- **GIVEN** a persona's user has a dynamically created role not in the standard set
- **WHEN** the Personas Index renders
- **THEN** a gray badge with the role name SHALL be displayed

---

### Requirement: Familia Route Authorization

All `gestor.familias.*` routes SHALL enforce the permission-to-route mapping defined above. Admin SHALL have full access (all 4 permissions); profesor SHALL have read-only access (`ver_familias` only); estudiante SHALL receive HTTP 403 for all familia routes.

#### Scenario: Admin has full familia access

- **GIVEN** a user with role `admin`
- **WHEN** the user requests any `gestor.familias.*` route
- **THEN** the response SHALL be HTTP 200
- **AND** all CRUD actions (index, create, store, show, edit, update, destroy) SHALL be accessible

#### Scenario: Profesor has read-only familia access

- **GIVEN** a user with role `profesor` (has `ver_familias` only)
- **WHEN** the user requests `GET /gestor/familias` or `GET /gestor/familias/{id}`
- **THEN** the response SHALL be HTTP 200
- **AND** requests to create, edit, or delete SHALL return HTTP 403

#### Scenario: Estudiante receives 403 on all familia routes

- **GIVEN** a user with role `estudiante` (lacks all `familias.*` permissions)
- **WHEN** the user requests any `gestor.familias.*` route
- **THEN** the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses all familia permission checks

- **GIVEN** a user with role `superadmin`
- **WHEN** the user requests any `gestor.familias.*` route
- **THEN** access SHALL be granted via `Gate::before` regardless of explicit permission assignments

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
