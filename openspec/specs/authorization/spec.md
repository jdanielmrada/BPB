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
| `ver_afi` | `gestor.cohortes.index`, `.show` |
| `inscribir_estudiante` | `gestor.afi-estudiantes.*` |
| `evaluar_proyecto` | `gestor.proyectos.*` |

Auth routes (`login`, `logout`, `password.cambiar`, `password.update`) and public routes (`/`, `/afi`, `/eventos`) SHALL NOT require permissions.

## Role-Permission Assignments

| Role | Permissions |
|---|---|
| superadmin | All 26 (bypass via `Gate::before`, no explicit assignment needed) |
| admin | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias`, `ver_ministerios`, `ver_afi`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos`, `inscribir_estudiante`, `evaluar_proyecto` |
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

### Requirement: AFI Route Permission Mapping

The Permission-to-Route Map SHALL include these entries:

| Permission | Routes Protected |
|---|---|
| `ver_afi` | `gestor.cohortes.index`, `.show` |
| `inscribir_estudiante` | `gestor.afi-estudiantes.*` |
| `evaluar_proyecto` | `gestor.proyectos.*` |

`ver_afi` (already seeded and assigned) now SHALL grant read-only access to cohortes. `inscribir_estudiante` and `evaluar_proyecto` (already seeded, previously unassigned) now SHALL protect their respective route groups.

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

#### Scenario: Superadmin bypasses all new AFI route checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any new AFI route (`gestor.cohortes.*`, `gestor.afi-estudiantes.*`, `gestor.proyectos.*`)
- THEN access SHALL be granted via `Gate::before` regardless of explicit permission assignments

---

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 26 permissions and assign them to roles per the Role-Permission Assignments table. The `superadmin` role SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL additionally receive `inscribir_estudiante` and `evaluar_proyecto`. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: 24 permissions; admin lacked inscribir_estudiante and evaluar_proyecto)

#### Scenario: Fresh seed creates all 26 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 26 records
- **AND** `admin` SHALL have `inscribir_estudiante` and `evaluar_proyecto` in addition to its existing 12 permissions
- **AND** `profesor` SHALL retain `ver_afi` (now grants read-only cohortes access)
- **AND** the `superadmin` role SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all 24 permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

---

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display ALL 26 permissions grouped in categories including an "AFI" category. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: 24 permissions, 6 categories, no AFI category)

#### Scenario: Role creation form shows all 26 permissions

- **GIVEN** superadmin accesses `GET /gestor/roles/create`
- **WHEN** the RoleForm renders
- **THEN** all 26 permissions SHALL be grouped in 7 categories
- **AND** the "AFI" category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`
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
