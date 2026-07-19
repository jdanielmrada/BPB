# Cohortes CRUD Specification

## Purpose

Gestor management of AFI cohorts: create, list, edit, toggle active, and delete. Cohorts belong to an AFI level from `afi_levels`.

## Requirements

### Requirement: Cohort CRUD

The system SHALL provide full CRUD for AFI cohortes. Each cohorte MUST have: `nombre` (string, required), `nivel` (FK `afi_levels`, required), `fecha_inicio` (date, required), `activo` (boolean, default true), `profesor_id` (FK `personas`, nullable), and `seccion` (string, nullable, e.g. "A", "B"). Listing SHALL be paginated, filterable by `nivel`, and SHALL show enrolled student count, profesor name, and seccion badge per cohorte.
(Previously: cohortes had no profesor_id or seccion fields; listing only showed student count)

#### Scenario: Create cohort with level and date

- GIVEN a user with `ver_afi`
- WHEN the user submits valid nombre, nivel, fecha_inicio, and optionally profesor_id and seccion
- THEN the cohorte SHALL be created with `activo = true`

#### Scenario: List cohorts with student count, profesor, and seccion

- GIVEN cohorts with enrolled students
- WHEN the user views the cohortes index
- THEN each row SHALL display the count of `afi_students`, the profesor's full name, and a seccion badge when set

#### Scenario: Filter cohorts by level

- GIVEN multiple cohortes across different levels
- WHEN the user filters by a specific `afi_levels` ID
- THEN only cohortes of that level SHALL be shown

#### Scenario: Toggle active status

- GIVEN an active cohorte
- WHEN the user toggles `activo` to false
- THEN the cohorte SHALL be deactivated and reflected in listing

#### Scenario: Edit cohort details

- GIVEN an existing cohorte
- WHEN the user updates nombre, fecha_inicio, profesor_id, or seccion
- THEN the changes SHALL be persisted

#### Scenario: Show cohort with enrolled students

- GIVEN a cohorte with enrolled `AfiStudents`
- WHEN the user views the cohorte detail page
- THEN enrolled students SHALL be listed with persona name and mentor
- AND the cohorte's profesor name and seccion SHALL be displayed

### Requirement: Profesor Assignment

The system SHALL allow assigning a persona as profesor to a cohorte via `profesor_id` (FK `personas`, nullable). When set, the cohorte's profesor SHALL be auto-assigned as mentor to newly enrolled students in that cohorte.

#### Scenario: Assign profesor to cohorte

- GIVEN a user creating or editing a cohorte
- WHEN the user selects a persona from the profesor dropdown
- THEN the cohorte's `profesor_id` SHALL be set

#### Scenario: Profesor is nullable

- GIVEN a cohorte without a profesor
- WHEN the user views or edits the cohorte
- THEN the profesor field SHALL be empty and no error SHALL occur

### Requirement: Seccion Field

The system SHALL allow setting an optional `seccion` field (string, nullable, e.g. "A", "B") on a cohorte.

#### Scenario: Set seccion on cohorte

- GIVEN a user creating or editing a cohorte
- WHEN the user enters a seccion value like "A"
- THEN the cohorte's `seccion` SHALL be persisted

#### Scenario: Seccion is nullable

- GIVEN a cohorte without a seccion
- WHEN the user views the cohorte
- THEN no seccion badge SHALL be displayed

### Requirement: Delete Guard

The system MUST NOT allow deletion of a cohorte with one or more enrolled `afi_students`.

#### Scenario: Delete empty cohort

- GIVEN a cohorte with zero enrolled students
- WHEN the user deletes the cohorte
- THEN the cohorte SHALL be removed

#### Scenario: Cannot delete cohort with students

- GIVEN a cohorte with at least one enrolled student
- WHEN the user attempts deletion
- THEN the system SHALL respond with a validation error
