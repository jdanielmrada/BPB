# Delta for Authorization

## ADDED Requirements

### Requirement: Curso Route Authorization

All `gestor.cursos.*` routes SHALL require `can:gestionar_cursos`. The Permission-to-Route Map SHALL include:

| Permission | Routes Protected |
|------------|------------------|
| `gestionar_cursos` | `gestor.cursos.index`, `.create`, `.store`, `.show`, `.edit`, `.update`, `.destroy`, and nested `gestor.cursos.{curso}.ediciones.*` |

Admin SHALL have `gestionar_cursos`; profesor and estudiante SHALL NOT.

#### Scenario: Admin accesses all curso routes

- GIVEN a user with role `admin` (has `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 200

#### Scenario: Profesor receives 403 on curso routes

- GIVEN a user with role `profesor` (lacks `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Estudiante receives 403 on curso routes

- GIVEN a user with role `estudiante` (lacks `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses curso route checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any `gestor.cursos.*` route
- THEN access SHALL be granted via `Gate::before`

## MODIFIED Requirements

### Requirement: Role-Permission Assignments

| Role | Permissions |
|---|---|
| superadmin | All 30 (bypass via `Gate::before`, no explicit assignment needed) |
| admin | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias`, `ver_ministerios`, `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios`, `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`, `gestionar_cursos`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos` |
| profesor | `ver_personas`, `ver_familias`, `ver_afi`, `ver_eventos`, `ver_dashboard` |
| estudiante | `ver_afi`, `ver_eventos` |

(Previously: admin had 19 permissions without `gestionar_cursos`; now 20)

### Requirement: Permission Seeder Integrity

The `RolesAndPermissionsSeeder` SHALL create exactly 30 permissions (4 new: `gestionar_cursos` + 3 `curso_evento_*` placeholders) and assign them to roles per the table above. `superadmin` SHALL receive zero explicit permissions (bypass via `Gate::before`). `admin` SHALL have exactly 20 permissions (was 19; adds `gestionar_cursos`). Profesor and estudiante SHALL NOT receive any new permissions. The seeder SHALL be idempotent via `firstOrCreate`.
(Previously: 26 permissions, admin had 19)

#### Scenario: Fresh seed creates all 30 permissions

- GIVEN an empty or reset database
- WHEN `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- THEN the `permissions` table SHALL contain exactly 30 records
- AND admin SHALL have 20 permissions including `gestionar_cursos`
- AND profesor SHALL have 5 permissions (unchanged)
- AND estudiante SHALL have 2 permissions (unchanged)
- AND `superadmin` SHALL have zero explicit permission assignments

#### Scenario: Re-running seeder is idempotent

- GIVEN all 30 permissions already exist
- WHEN the seeder runs again
- THEN no duplicate permissions or role assignments SHALL be created

#### Scenario: Fresh seed grants admin gestionar_cursos

- GIVEN an empty or reset database
- WHEN `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- THEN admin SHALL have `gestionar_cursos` as part of its 20 permissions

#### Scenario: Re-running seeder preserves admin gestionar_cursos

- GIVEN admin already has `gestionar_cursos`
- WHEN the seeder runs again
- THEN no duplicate assignment SHALL be created
- AND admin SHALL still have exactly 20 permissions

### Requirement: AFI Route Permission Mapping

The Permission-to-Route Map SHALL include:

| Permission | Routes Protected |
|------------|------------------|
| `ver_afi` | `gestor.cohortes.index`, `.show` |
| `inscribir_estudiante` | `gestor.afi-estudiantes.*` |
| `evaluar_proyecto` | `gestor.proyectos.*` |
| `gestionar_niveles` | `gestor.niveles.*` |
| `gestionar_modulos` | `gestor.modulos.*` |
| `gestionar_cursos` | `gestor.cursos.*` |

All entries SHALL be assigned per the Role-Permission Assignments table. `gestionar_cursos` SHALL additionally gate all nested `gestor.cursos.{curso}.ediciones.*` routes.
(Previously: AFI mapping had 5 entries; gestionar_cursos did not exist)

#### Scenario: ver_afi grants read-only cohortes access

- GIVEN a user with `ver_afi`
- WHEN the user requests `GET /gestor/cohortes` or `GET /gestor/cohortes/{id}`
- THEN the response SHALL be HTTP 200
- AND requests to create, edit, or delete SHALL receive HTTP 403

#### Scenario: gestionar_cursos gates course routes

- GIVEN a user without `gestionar_cursos`
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses all AFI route checks

- GIVEN a user with role `superadmin`
- WHEN the user requests any AFI route (`gestor.cohortes.*`, `gestor.afi-estudiantes.*`, `gestor.proyectos.*`, `gestor.niveles.*`, `gestor.modulos.*`, `gestor.cursos.*`)
- THEN access SHALL be granted via `Gate::before`

### Requirement: Role CRUD Permission Scope

The `gestor.roles.*` routes SHALL be protected by `gestionar_roles` permission. The `RoleForm` component SHALL display all permissions grouped in categories including an "AFI" category. The AFI category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`, `gestionar_cursos`, `curso_evento_crear`, `curso_evento_editar`, `curso_evento_eliminar`. No "No sembrado" badges SHALL appear after seeder execution.
(Previously: AFI category had 5 permissions; now 9 with 4 new: gestionar_cursos + 3 curso_evento_*)

#### Scenario: Role creation form shows 9 AFI permissions

- GIVEN superadmin accesses `GET /gestor/roles/create`
- WHEN the RoleForm renders
- THEN the "AFI" category SHALL contain: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`, `gestionar_cursos`, `curso_evento_crear`, `curso_evento_editar`, `curso_evento_eliminar`
- AND no permission SHALL display the "No sembrado" badge

#### Scenario: Role controller requires gestionar_roles

- GIVEN a user without `gestionar_roles`
- WHEN the user requests any `gestor.roles.*` route
- THEN the response SHALL be HTTP 403
