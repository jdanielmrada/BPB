# Authorization Specification

## Purpose

Granular Spatie permission enforcement across all `gestor.*` routes with Super Admin universal bypass via `Gate::before`.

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

Auth routes (`login`, `logout`, `password.cambiar`, `password.update`) and public routes (`/`, `/afi`, `/eventos`) SHALL NOT require permissions.

## Role-Permission Assignments

| Role | Permissions |
|---|---|
| Super Admin | All 24 (bypass via `Gate::before`, no explicit assignment needed) |
| Pastor | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `ver_ministerios`, `ver_afi`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos` |
| Líder | `ver_personas`, `ver_familias`, `ver_afi`, `ver_eventos`, `ver_dashboard` |
| Estudiante | `ver_afi`, `ver_eventos` |

## Requirements

### Requirement: Super Admin Universal Access

The system SHALL grant unrestricted access to ALL `gestor.*` routes for any user with the `Super Admin` role, evaluated BEFORE route-level permission checks.

#### Scenario: Super Admin accesses any gestor route

- **GIVEN** a user authenticated with role `Super Admin`
- **WHEN** the user requests ANY `gestor.*` route
- **THEN** the request SHALL be authorized regardless of assigned permissions
- **AND** no 403 response SHALL be returned

#### Scenario: Gate::before returns null for non-Super-Admin

- **GIVEN** a user authenticated with role `Pastor`
- **WHEN** `Gate::before` evaluates the user
- **THEN** the gate SHALL return `null`, allowing route-level `can:` middleware to proceed with normal checks

### Requirement: Route-Level Permission Enforcement

Every gestor route listed in the Permission-to-Route Map SHALL require its mapped permission via `->middleware('can:...')`. Requests from users lacking the required permission SHALL receive HTTP 403.

#### Scenario: Authorized user accesses route with required permission

- **GIVEN** a user with role `Pastor` (has `ver_personas`)
- **WHEN** the user requests `GET /gestor/personas`
- **THEN** the response SHALL be HTTP 200

#### Scenario: Unauthorized user receives 403

- **GIVEN** a user with role `Estudiante` (lacks `ver_personas`)
- **WHEN** the user requests `GET /gestor/personas`
- **THEN** the response SHALL be HTTP 403

#### Scenario: Unauthenticated user redirected to login

- **GIVEN** no authenticated session
- **WHEN** the user requests any `gestor.*` route
- **THEN** the response SHALL redirect to `/gestor/login`

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 24 permissions (19 existing + 5 new) and assign them to roles as specified in the Role-Permission Assignments table. The seeder SHALL be idempotent via `firstOrCreate`.

#### Scenario: Fresh seed creates all 24 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 24 records
- **AND** `Super Admin`, `Pastor`, `Líder`, and `Estudiante` roles SHALL have the permissions listed in the assignments table

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all 24 permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display ALL 24 permissions grouped in categories including a new "Administración del Sistema" category. No "No sembrado" badges SHALL appear after seeder execution.

#### Scenario: Role creation form shows all 24 permissions

- **GIVEN** Super Admin accesses `GET /gestor/roles/create`
- **WHEN** the RoleForm renders
- **THEN** all 24 permissions SHALL be grouped in 6 categories
- **AND** the "Administración del Sistema" category SHALL contain: `gestionar_roles`, `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`, `ver_dashboard`
- **AND** no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- **GIVEN** a user without `gestionar_roles`
- **WHEN** the user requests any `gestor.roles.*` route
- **THEN** the response SHALL be HTTP 403
