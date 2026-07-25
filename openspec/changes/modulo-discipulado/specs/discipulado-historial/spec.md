# Discipulado Historial Specification

## Purpose

Audit trail for every `pastor_id` change on a persona. Records who changed it, from/to which tutor, and when — triggered automatically in `PersonaController::update`.

## Requirements

### Requirement: Auto-Record pastor_id Changes

The system SHALL insert a row into `Discipulado_historial` whenever a persona's `pastor_id` is created or changed via `PersonaController::update`, BEFORE the persona model is saved. A `pastor_id` change where the new value equals the stored value SHALL NOT produce a history row.

| Column | Type | Description |
|---|---|---|
| `persona_id` | FK→personas | The disciple |
| `tutor_anterior_id` | FK→personas, nullable | Previous tutor (null if first assignment) |
| `tutor_nuevo_id` | FK→personas, nullable | New tutor (null if tutor removed) |
| `fecha_cambio` | timestamp | `now()` at insert time |
| `cambiado_por` | FK→users | `auth()->id()` of the actor |
| `motivo` | nullable text | Optional reason |

#### Scenario: First tutor assignment

- GIVEN a persona with `pastor_id = null`
- WHEN `update()` receives `pastor_id = 42` (different from stored)
- THEN a `Discipulado_historial` row SHALL be inserted with `tutor_anterior_id = null`, `tutor_nuevo_id = 42`
- AND `cambiado_por` SHALL equal `auth()->id()`

#### Scenario: Tutor reassignment

- GIVEN a persona with `pastor_id = 42`
- WHEN `update()` receives `pastor_id = 99` (different from stored)
- THEN a row SHALL be inserted with `tutor_anterior_id = 42`, `tutor_nuevo_id = 99`

#### Scenario: No-op — same tutor value

- GIVEN a persona with `pastor_id = 42`
- WHEN `update()` receives `pastor_id = 42`
- THEN no `Discipulado_historial` row SHALL be inserted

#### Scenario: Tutor removal (set to null)

- GIVEN a persona with `pastor_id = 42`
- WHEN `update()` receives `pastor_id = null`
- THEN a row SHALL be inserted with `tutor_anterior_id = 42`, `tutor_nuevo_id = null`

#### Scenario: Update excludes pastor_id from payload

- GIVEN a persona with `pastor_id = 42`
- WHEN `update()` receives a request WITHOUT the `pastor_id` key
- THEN no `Discipulado_historial` row SHALL be inserted (Eloquent fills unchanged values)

#### Scenario: Actor tracking on every change

- GIVEN an authenticated user with `id = 7`
- WHEN any `pastor_id` change triggers a history insert
- THEN `cambiado_por` SHALL equal `7`

### Requirement: Read-Only History

The `Discipulado_historial` table SHALL be append-only from the UI layer. No edit, update, or delete operations SHALL be exposed for history rows. The model MAY define the `HasMany` relationship on `Persona` and belong-to relationships for `tutorAnterior`, `tutorNuevo`, and `cambiadoPor`.

#### Scenario: No edit/delete buttons on history rows

- GIVEN the expanded persona panel renders the "Historial de Discipulado" table
- WHEN a user views any history row
- THEN no edit or delete action SHALL be visible

### Requirement: Historial Display in Panel

The expanded persona panel SHALL include a "Historial de Discipulado" table showing all history rows for that persona, sorted by `fecha_cambio DESC`.

| Column | Source |
|---|---|
| Fecha | `fecha_cambio` formatted as `DD/MM/YYYY HH:mm` |
| Tutor Anterior | `tutorAnterior.nombres` + `tutorAnterior.apellidos` or "—" if null |
| Tutor Nuevo | `tutorNuevo.nombres` + `tutorNuevo.apellidos` or "—" if null |
| Cambiado por | `cambiadoPor.name` |
| Motivo | `motivo` or "—" if null |

#### Scenario: History table shows all entries for a persona

- GIVEN a persona with 3 history rows
- WHEN the expanded panel renders the "Discipulado" section
- THEN all 3 rows SHALL be visible, newest first

#### Scenario: History table is empty for new persona

- GIVEN a persona with zero history rows (no tutor has ever been assigned)
- WHEN the expanded panel renders the "Discipulado" section
- THEN the history table SHALL display an empty state message ("Sin historial de cambios")
