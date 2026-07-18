# Delta for Authorization

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 26 permissions and assign them to roles per the Role-Permission Assignments table. The `superadmin` role SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL additionally receive `inscribir_estudiante` and `evaluar_proyecto`. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: 24 permissions; admin lacked inscribir_estudiante and evaluar_proyecto)

#### Scenario: Fresh seed creates all 26 permissions

- GIVEN an empty or reset database
- WHEN `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- THEN the `permissions` table SHALL contain exactly 26 records
- AND `admin` SHALL have `inscribir_estudiante` and `evaluar_proyecto` in addition to its existing 12 permissions
- AND `profesor` SHALL retain `ver_afi` (now grants read-only cohortes access)
- AND the `superadmin` role SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- GIVEN all 26 permissions already exist
- WHEN the seeder runs again
- THEN no duplicate permissions or role assignments SHALL be created

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display ALL 26 permissions grouped in categories including an "AFI" category. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: 24 permissions, 6 categories, no AFI category)

#### Scenario: Role creation form shows all 26 permissions

- GIVEN superadmin accesses `GET /gestor/roles/create`
- WHEN the RoleForm renders
- THEN all 26 permissions SHALL be grouped in 7 categories
- AND the "AFI" category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`
- AND no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- GIVEN a user without `gestionar_roles`
- WHEN the user requests any `gestor.roles.*` route
- THEN the response SHALL be HTTP 403
