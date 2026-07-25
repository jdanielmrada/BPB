# Discipulado Panel Specification

## Purpose

Enhanced "Discipulado" section inside the expanded persona panel (`Personas/Index.tsx`). Replaces the current static "Mentor / Pastor" card with live tutor info, time-since-assignment, and action buttons gated by `gestionar_Discipulado`.

## Requirements

### Requirement: Current Tutor Display

When a persona has a tutor (`pastor_id` is not null), the "Discipulado" section SHALL display the tutor's full name, ecclesiastical cargo, and time elapsed since the most recent assignment from `Discipulado_historial`.

#### Scenario: Persona with assigned tutor

- GIVEN a persona with `pastor_id = 42` and the latest history row has `fecha_cambio = 2026-04-10`
- WHEN the expanded panel renders
- THEN the "Discipulado" section SHALL show the tutor's nombre, apellidos, and cargo
- AND SHALL show "3 meses, 9 días" (calculated from today 2026-07-19)

#### Scenario: Persona with tutor but no cargo

- GIVEN a persona whose tutor has `cargo = null`
- WHEN the panel renders
- THEN the cargo SHALL display as "Sin cargo"

### Requirement: No-Tutor Display

When a persona has no tutor (`pastor_id` is null), the "Discipulado" section SHALL display "Sin tutor" and the time elapsed since the last tutor was removed (or "Nunca asignado" if no history exists).

#### Scenario: Persona after tutor removal

- GIVEN a persona with `pastor_id = null` whose last history row has `tutor_nuevo_id = null` and `fecha_cambio = 2026-06-01`
- WHEN the expanded panel renders
- THEN SHALL display "Sin tutor hace 1 mes"

#### Scenario: Persona never assigned a tutor

- GIVEN a persona with `pastor_id = null` and zero history rows
- WHEN the expanded panel renders
- THEN SHALL display "Sin tutor (nunca asignado)"

### Requirement: Cambiar Tutor Action

Users with `gestionar_Discipulado` permission SHALL see a "Cambiar tutor" button. Clicking it SHALL open a modal/dropdown listing personas whose `cargo` is in the `cargos_mentores` table. Selecting a new tutor SHALL submit a `pastor_id` update via the existing `PersonaController::update` endpoint.

#### Scenario: Cambiar tutor visible for authorized user

- GIVEN a user with `gestionar_Discipulado`
- WHEN the expanded panel renders the "Discipulado" section
- THEN the "Cambiar tutor" button SHALL be visible

#### Scenario: Cambiar tutor hidden for unauthorized user

- GIVEN a user WITHOUT `gestionar_Discipulado`
- WHEN the expanded panel renders the "Discipulado" section
- THEN the "Cambiar tutor" button SHALL NOT be visible

#### Scenario: Selecting a new tutor triggers update

- GIVEN the "Cambiar tutor" modal is open and the user selects persona id 99
- WHEN the form is submitted
- THEN `PUT /gestor/personas/{id}` SHALL be called with `pastor_id = 99`
- AND on success the panel SHALL refresh showing the new tutor

### Requirement: Quitar Tutor Action

Users with `gestionar_Discipulado` SHALL see a "Quitar tutor" button. Clicking it SHALL show a confirmation dialog. On confirm, it SHALL set `pastor_id` to null.

#### Scenario: Quitar tutor with confirmation

- GIVEN a persona with an assigned tutor
- WHEN the user clicks "Quitar tutor" and confirms
- THEN `pastor_id` SHALL be set to `null`
- AND the panel SHALL refresh showing "Sin tutor hace 0 días"

#### Scenario: Quitar tutor hidden when no tutor assigned

- GIVEN a persona with `pastor_id = null`
- WHEN the expanded panel renders
- THEN "Quitar tutor" SHALL NOT be visible

### Requirement: Panel Refresh After Change

After any tutor change (assignment or removal), the panel SHALL refresh via Inertia router to show the updated tutor name and historial table.

#### Scenario: Panel refreshes after tutor change

- GIVEN the "Cambiar tutor" action completes successfully
- WHEN the Inertia `onSuccess` callback fires
- THEN the persona's `pastor` prop SHALL reflect the new tutor
- AND the "Historial de Discipulado" table SHALL include the new change row
