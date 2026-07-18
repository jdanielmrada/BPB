# Delta for Authorization

## MODIFIED Requirements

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

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 24 permissions and assign them to roles per the Role-Permission Assignments table. The `superadmin` role SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL receive the same permissions `Pastor` had; `profesor` SHALL receive the same permissions `Líder` had. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: roles named `Super Admin`, `Pastor`, `Líder`, `Estudiante`; `Super Admin` received explicit permission assignments)

#### Scenario: Fresh seed creates all 24 permissions

- **GIVEN** an empty or reset database
- **WHEN** `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- **THEN** the `permissions` table SHALL contain exactly 24 records
- **AND** `admin`, `profesor`, and `estudiante` roles SHALL have the permissions listed in the assignments table
- **AND** the `superadmin` role SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- **GIVEN** all 24 permissions already exist
- **WHEN** the seeder runs again
- **THEN** no duplicate permissions or role assignments SHALL be created

---

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display ALL 24 permissions grouped in categories including an "Administración del Sistema" category. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: referenced `Super Admin` — now `superadmin`)

#### Scenario: Role creation form shows all 24 permissions

- **GIVEN** superadmin accesses `GET /gestor/roles/create`
- **WHEN** the RoleForm renders
- **THEN** all 24 permissions SHALL be grouped in 6 categories
- **AND** the "Administración del Sistema" category SHALL contain: `gestionar_roles`, `gestionar_cargos`, `gestionar_usuarios`, `alternar_acceso`, `ver_dashboard`
- **AND** no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- **GIVEN** a user without `gestionar_roles`
- **WHEN** the user requests any `gestor.roles.*` route
- **THEN** the response SHALL be HTTP 403

---

## ADDED Requirements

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
