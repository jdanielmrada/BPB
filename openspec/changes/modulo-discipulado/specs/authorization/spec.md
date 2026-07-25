# Delta for Authorization

## ADDED Requirements

### Requirement: Discipulado Permission and Route Protection

The Permission-to-Route Map SHALL include a new entry:

| Permission | Routes Protected |
|---|---|
| `gestionar_Discipulado` | `gestor.Discipulado.dashboard` |

The total permission count SHALL increase from 30 to 31. The `admin` role SHALL receive `gestionar_Discipulado`, increasing its permission count from 22 to 23. `profesor` and `estudiante` SHALL NOT receive `gestionar_Discipulado`. Superadmin SHALL bypass via `Gate::before` as with all other permissions.

#### Scenario: gestionar_Discipulado gates dashboard route

- GIVEN a user without `gestionar_Discipulado`
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 403

#### Scenario: Admin has gestionar_Discipulado and can access

- GIVEN a user with role `admin` (has `gestionar_Discipulado`)
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 200

#### Scenario: Profesor receives 403 on Discipulado dashboard

- GIVEN a user with role `profesor` (lacks `gestionar_Discipulado`)
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 403

#### Scenario: Estudiante receives 403 on Discipulado dashboard

- GIVEN a user with role `estudiante` (lacks `gestionar_Discipulado`)
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 403

#### Scenario: Superadmin bypasses Discipulado check

- GIVEN a user with role `superadmin`
- WHEN the user requests `GET /gestor/Discipulado`
- THEN access SHALL be granted via `Gate::before` regardless of explicit permission assignments

### Requirement: Permission Seeder Update

The `RolesAndPermissionsSeeder` SHALL create `gestionar_Discipulado` via `firstOrCreate` alongside the existing 30 permissions (total now 31). The `admin` role's `syncPermissions` SHALL include `gestionar_Discipulado`, increasing admin from 22 to 23 explicit permissions. The seeder SHALL remain idempotent.

#### Scenario: Fresh seed creates 31 permissions

- GIVEN an empty or reset database
- WHEN `php artisan db:seed --class=RolesAndPermissionsSeeder` runs
- THEN the `permissions` table SHALL contain exactly 31 records
- AND `gestionar_Discipulado` SHALL exist
- AND admin SHALL have exactly 23 permissions including `gestionar_Discipulado`

#### Scenario: Re-running seeder is idempotent

- GIVEN `gestionar_Discipulado` already exists and admin already has it
- WHEN the seeder runs again
- THEN no duplicate permissions or role assignments SHALL be created
- AND admin SHALL still have exactly 23 permissions

### Requirement: Discipulado Nav Item

The GestorLayout sidebar SHALL include a "Discipulado" navigation item linking to `route('gestor.Discipulado.dashboard')`. It SHALL appear between "Dashboard" and "Personas" in the `navItems` array. The item SHALL use a `UserCheck` icon (Lucide) and SHALL only be visible to users who have the `gestionar_Discipulado` permission. The item SHALL highlight with the active visual state when the current route matches `gestor.Discipulado.dashboard`.

#### Scenario: Admin sees Discipulado nav item

- GIVEN a user with role `admin` (has `gestionar_Discipulado`)
- WHEN GestorLayout renders
- THEN the "Discipulado" nav item SHALL be visible

#### Scenario: Profesor does NOT see Discipulado nav item

- GIVEN a user with role `profesor` (lacks `gestionar_Discipulado`)
- WHEN GestorLayout renders
- THEN the "Discipulado" nav item SHALL NOT be visible

#### Scenario: Discipulado nav item shows active state

- GIVEN a user with `gestionar_Discipulado` navigates to `/gestor/Discipulado`
- WHEN GestorLayout renders
- THEN the "Discipulado" nav item SHALL display the active highlight state
