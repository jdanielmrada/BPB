# Delta for Authorization

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create the `gestionar_niveles` and `gestionar_modulos` permissions and assign them to the `admin` role. The `admin` role SHALL additionally receive these two permissions in addition to its existing set. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: admin had inscribir_estudiante and evaluar_proyecto; gestionar_niveles and gestionar_modulos did not exist)

#### Scenario: Fresh seed creates new AFI permissions

- GIVEN an empty or reset database
- WHEN `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- THEN the `permissions` table SHALL contain `gestionar_niveles` and `gestionar_modulos`
- AND `admin` SHALL have `gestionar_niveles` and `gestionar_modulos` in addition to its existing permissions
- AND `superadmin` SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- GIVEN all permissions already exist
- WHEN the seeder runs again
- THEN no duplicate permissions or role assignments SHALL be created

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display all permissions grouped in categories including an "AFI" category. The AFI category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: AFI category had 3 permissions: ver_afi, inscribir_estudiante, evaluar_proyecto)

#### Scenario: Role creation form shows all permissions

- GIVEN superadmin accesses `GET /gestor/roles/create`
- WHEN the RoleForm renders
- THEN the "AFI" category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`
- AND no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- GIVEN a user without `gestionar_roles`
- WHEN the user requests any `gestor.roles.*` route
- THEN the response SHALL be HTTP 403
