# Cursos CRUD Specification

## Purpose

Gestor management of AFI courses (`afi_courses`). Each course holds bilingual metadata, an optional AFI level, and a list of editions. Courses may exist without a level (`afi_level_id` nullable).

## Requirements

### Requirement: Curso CRUD

The system SHALL provide full CRUD for AFI courses via `gestor.cursos.*` routes gated by `can:gestionar_cursos`. Each curso MUST have: `name_es` (required), `name_en` (required). Optional fields: `summary_es`, `summary_en`, `order` (integer), `duration_hours` (integer, nullable), `afi_level_id` (FK `afi_levels`, nullable). Listing SHALL be paginated, searchable by `name_es`/`name_en`, filterable by `afi_level_id`, and SHALL show edition count per curso.

#### Scenario: List courses with edition count

- GIVEN courses with zero or more editions
- WHEN the user views the cursos index
- THEN each row SHALL display name_es, level name (or empty), duration_hours, and edition count

#### Scenario: Search courses by name

- GIVEN multiple courses with different names
- WHEN the user types a search query matching `name_es` or `name_en`
- THEN only matching courses SHALL be shown

#### Scenario: Filter courses by level

- GIVEN courses across different `afi_levels`
- WHEN the user filters by a specific `afi_level_id`
- THEN only courses of that level SHALL be shown

#### Scenario: Create course without level

- GIVEN a user with `gestionar_cursos`
- WHEN the user submits valid `name_es`, `name_en` with `afi_level_id` omitted
- THEN the course SHALL be created with `afi_level_id = null`

#### Scenario: Create course with all optional fields

- GIVEN a user with `gestionar_cursos`
- WHEN the user submits name_es, name_en, summary_es, summary_en, order, duration_hours, and afi_level_id
- THEN the course SHALL be created with all fields persisted

#### Scenario: Create fails without required fields

- GIVEN the create form is submitted
- WHEN `name_es` or `name_en` is empty
- THEN the system SHALL return validation errors

#### Scenario: Edit course pre-populates form

- GIVEN an existing course with all fields set
- WHEN the user opens the edit page
- THEN the form SHALL display current values for all fields including afi_level_id

#### Scenario: Update course sets level to null

- GIVEN a course with an assigned `afi_level_id`
- WHEN the user updates the course with `afi_level_id` set to `null`
- THEN the course's `afi_level_id` SHALL become null

#### Scenario: Update course validates same as create

- GIVEN an existing course being edited
- WHEN `name_es` or `name_en` is cleared
- THEN the system SHALL return validation errors

#### Scenario: Delete course with no editions

- GIVEN a course with zero editions
- WHEN the user deletes the course
- THEN the course SHALL be removed

#### Scenario: Cannot delete course with editions

- GIVEN a course with at least one edition
- WHEN the user attempts deletion
- THEN the system SHALL respond with a validation error

### Requirement: Permission Gating

All `gestor.cursos.*` routes SHALL require `can:gestionar_cursos`.

#### Scenario: Admin accesses cursos

- GIVEN a user with role `admin` (has `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 200

#### Scenario: Profesor receives 403

- GIVEN a user with role `profesor` (lacks `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 403

#### Scenario: Estudiante receives 403

- GIVEN a user with role `estudiante` (lacks `gestionar_cursos`)
- WHEN the user requests any `gestor.cursos.*` route
- THEN the response SHALL be HTTP 403
