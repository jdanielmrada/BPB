# Curso Ediciones Specification

## Purpose

CRUD for `curso_ediciones` nested under a course. Each edition represents a specific offering of a course with dates, professor, location, and student enrollment tracking.

## Requirements

### Requirement: Edición CRUD

The system SHALL provide full CRUD for `curso_ediciones` via `gestor.cursos.{curso}.ediciones.*` routes gated by `can:gestionar_cursos`. Each edición MUST have: `fecha_inicio` (date, required), `profesor_id` (FK `personas`, required). Optional: `fecha_fin` (date, nullable, MUST be >= `fecha_inicio`), `ubicacion` (string, nullable), `capacidad_maxima` (integer, nullable), `estado` (string, default `'activo'`). The index SHALL display within the course Show page.

| Column | Type | Rules |
|--------|------|-------|
| fecha_inicio | date | required |
| fecha_fin | date | nullable, `after_or_equal:fecha_inicio` |
| profesor_id | FK personas | required, filtered to cargos_mentores (Pastor/Líder) |
| ubicacion | string | nullable |
| capacidad_maxima | integer | nullable |
| estado | string | default `'activo'` |

#### Scenario: List editions within course show

- GIVEN a course with multiple editions
- WHEN the user views the course Show page
- THEN each edition row SHALL display fecha_inicio, fecha_fin, profesor full name, estado badge, and estudiantes_count

#### Scenario: Create edition for a course

- GIVEN a user with `gestionar_cursos` on the course Show page
- WHEN the user submits valid fecha_inicio, profesor_id, and optional fields
- THEN the edition SHALL be created linked to the course

#### Scenario: Create fails without required fields

- GIVEN the create edition form is submitted
- WHEN `fecha_inicio` or `profesor_id` is empty
- THEN the system SHALL return validation errors

#### Scenario: fecha_fin must be on or after fecha_inicio

- GIVEN fecha_inicio is `2026-06-01`
- WHEN the user submits fecha_fin as `2026-05-01`
- THEN the system SHALL return a validation error

#### Scenario: fecha_fin can be null

- GIVEN a valid edition submission
- WHEN fecha_fin is omitted
- THEN the edition SHALL be created with `fecha_fin = null`

#### Scenario: Edit edition pre-populates form

- GIVEN an existing edition
- WHEN the user opens the edit page
- THEN all current values including profesor_id SHALL be pre-populated

#### Scenario: Update edition changes all values

- GIVEN an existing edition
- WHEN the user updates fecha_inicio, fecha_fin, profesor_id, ubicacion, capacidad_maxima, or estado
- THEN the changes SHALL be persisted

#### Scenario: Delete edition with no students

- GIVEN an edition with no `curso_edicion_estudiante` records
- WHEN the user deletes the edition
- THEN the edition SHALL be removed

#### Scenario: Cannot delete edition with enrolled students

- GIVEN an edition with at least one enrolled student
- WHEN the user attempts deletion
- THEN the system SHALL respond with a validation error

### Requirement: Nested Routing

All edition routes SHALL nest under `gestor.cursos.{curso}.ediciones.*` with route model binding resolving both parent course and child edition.

#### Scenario: Edition route resolves course context

- GIVEN a user navigates to `gestor.cursos.{curso}.ediciones.create`
- WHEN the page renders
- THEN the course name SHALL be displayed as breadcrumb context

### Requirement: Permission Gating

All `gestor.cursos.{curso}.ediciones.*` routes SHALL require `can:gestionar_cursos`.

#### Scenario: Unauthorized receives 403 on edition routes

- GIVEN a user without `gestionar_cursos`
- WHEN the user requests any edition route
- THEN the response SHALL be HTTP 403
