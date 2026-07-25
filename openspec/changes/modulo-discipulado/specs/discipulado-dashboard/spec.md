# Discipulado Dashboard Specification

## Purpose

A dedicated dashboard page at `/gestor/Discipulado` showing real-time mentorship stats, distribution charts, and drill-down tables. Replaces the current mock stats section with live data from `personas` and `Discipulado_historial`.

## Requirements

### Requirement: Dashboard Route and Permission Gate

The route `GET /gestor/Discipulado` SHALL be named `gestor.Discipulado.dashboard` and SHALL require `can:gestionar_Discipulado`. The route SHALL render an Inertia page `Gestor/Discipulado/Dashboard` with props: `stats`, `distribucion`, `sinTutor`, `tutoresActivos`.

#### Scenario: Authorized user accesses dashboard

- GIVEN a user with `gestionar_Discipulado`
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 200 with the Dashboard page

#### Scenario: Unauthorized user receives 403

- GIVEN a user WITHOUT `gestionar_Discipulado`
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL be HTTP 403

#### Scenario: Unauthenticated user redirected to login

- GIVEN no authenticated session
- WHEN the user requests `GET /gestor/Discipulado`
- THEN the response SHALL redirect to `/gestor/login`

### Requirement: Stats Cards

The dashboard SHALL display four stats cards at the top:

| Card | Query |
|---|---|
| Total personas | `Persona::count()` |
| Personas con tutor | `Persona::whereNotNull('pastor_id')->count()` |
| Personas sin tutor | `Persona::whereNull('pastor_id')->count()` |
| Tutores activos | `Persona::whereIn('id', Persona::whereNotNull('pastor_id')->pluck('pastor_id'))->count()` |

#### Scenario: All stats render with real counts

- GIVEN the database has 100 personas, 70 with tutor, 30 without, 12 unique tutors
- WHEN the dashboard loads
- THEN the four cards SHALL display 100, 70, 30, and 12 respectively

### Requirement: Distribución de Discipulados Chart

A horizontal bar chart SHALL display the top N tutores (sorted by disciple count descending) using CSS/Tailwind bars. Each bar SHALL show the tutor's full name and disciple count. No external chart library SHALL be used.

#### Scenario: Top tutores chart renders bars

- GIVEN tutor "Juan Pérez" has 15 disciples, "María López" has 8
- WHEN the dashboard renders
- THEN "Juan Pérez" SHALL appear first with a wider bar labeled "15"
- AND "María López" SHALL appear second with a narrower bar labeled "8"

#### Scenario: Empty chart when no tutors exist

- GIVEN zero personas have a `pastor_id`
- WHEN the dashboard renders
- THEN the chart SHALL display "No hay tutores activos"

### Requirement: Personas sin Tutor Table

A table SHALL list all personas with `pastor_id = null`, sorted by `nombres ASC`, with columns: Nombre, Email. Clicking a row SHALL navigate to `gestor.personas.index` with that persona's ID in a query param to auto-expand it.

#### Scenario: Table lists untutored personas

- GIVEN 5 personas have `pastor_id = null`
- WHEN the dashboard renders
- THEN all 5 SHALL appear in the table sorted by `nombres`

#### Scenario: Row click links to personas index

- GIVEN the "Personas sin tutor" table renders
- WHEN a user clicks a row for persona id 7
- THEN the browser SHALL navigate to `/gestor/personas?expand=7`

#### Scenario: Empty table when all have tutors

- GIVEN every persona has a `pastor_id`
- WHEN the dashboard renders
- THEN the table SHALL display "Todas las personas tienen tutor asignado"

### Requirement: Tutores Activos Table

A table SHALL list all personas who have at least one disciple (`pastor_id` pointing to them), with columns: Nombre, Cargo, Discípulos (count).

#### Scenario: Table lists active tutors with counts

- GIVEN persona "Ana Rojas" (cargo: Pastor) has 12 disciples
- WHEN the dashboard renders
- THEN the "Tutores activos" table SHALL show "Ana Rojas", "Pastor", "12"

#### Scenario: Persona with cargo but no disciples is excluded

- GIVEN persona "Carlos Ruiz" has `cargo = 'Pastor'` in `cargos_mentores` but zero disciples
- WHEN the dashboard renders
- THEN "Carlos Ruiz" SHALL NOT appear in the "Tutores activos" table
