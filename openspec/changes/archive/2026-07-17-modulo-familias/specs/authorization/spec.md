# Delta for Authorization

## Structural Changes

### Permission-to-Route Map — Additions

The following rows SHALL be appended to the Permission-to-Route Map table in the main spec:

| Permission | Routes Protected |
|---|---|
| `ver_familias` | `gestor.familias.index`, `.show` |
| `crear_familias` | `gestor.familias.create`, `.store` |
| `editar_familias` | `gestor.familias.edit`, `.update` |
| `eliminar_familias` | `gestor.familias.destroy` |

### Role-Permission Assignments — Updates

The `admin` role SHALL additionally receive `crear_familias`, `editar_familias`, `eliminar_familias`. (It already has `ver_familias`.)

The `profesor` role already has `ver_familias` — no change required.

Updated assignments table rows:

| Role | Permissions |
|---|---|
| admin | `ver_personas`, `crear_personas`, `editar_personas`, `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias`, `ver_ministerios`, `ver_afi`, `ver_eventos`, `ver_dashboard`, `gestionar_cargos` |
| profesor | `ver_personas`, `ver_familias`, `ver_afi`, `ver_eventos`, `ver_dashboard` |

The seeder's total permission count SHALL remain 24 (the 4 `familias.*` permissions are already seeded).

## ADDED Requirements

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
