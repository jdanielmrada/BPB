# Cohortes CRUD Specification

## Purpose

Gestor management of AFI cohorts: create, list, edit, toggle active, and delete. Cohorts belong to an AFI level from `afi_levels`.

## Requirements

### Requirement: Cohort CRUD

The system SHALL provide full CRUD for AFI cohortes. Each cohorte MUST have: `nombre` (string, required), `nivel` (FK `afi_levels`, required), `fecha_inicio` (date, required), `activo` (boolean, default true). Listing SHALL be paginated, filterable by `nivel`, and SHALL show enrolled student count per cohorte.

#### Scenario: Create cohort with level and date

- GIVEN a user with `ver_afi`
- WHEN the user submits valid nombre, nivel, and fecha_inicio
- THEN the cohorte SHALL be created with `activo = true`

#### Scenario: List cohorts with student count

- GIVEN cohorts with enrolled students
- WHEN the user views the cohortes index
- THEN each row SHALL display the count of `afi_students`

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
- WHEN the user updates nombre or fecha_inicio
- THEN the changes SHALL be persisted

#### Scenario: Show cohort with enrolled students

- GIVEN a cohorte with enrolled `AfiStudents`
- WHEN the user views the cohorte detail page
- THEN enrolled students SHALL be listed with persona name and mentor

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
