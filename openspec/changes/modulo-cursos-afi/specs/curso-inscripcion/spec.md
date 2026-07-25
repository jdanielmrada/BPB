# Curso Inscripción Specification

## Purpose

Student enrollment management for course editions via the `curso_edicion_estudiante` pivot table. Administrators enroll and unenroll personas in specific editions from the edition Show page.

## Requirements

### Requirement: Enroll Student in Edition

The system SHALL allow enrolling a persona in a course edition via `gestor.cursos.{curso}.ediciones.{edicion}/inscribir` gated by `can:gestionar_cursos`. Enrollment SHALL create a `curso_edicion_estudiante` pivot record linking `persona_id` to `curso_edicion_id`.

#### Scenario: Enroll a persona in an edition

- GIVEN a user with `gestionar_cursos` viewing an edition Show page
- WHEN the user selects a persona from the searchable selector and submits
- THEN a `curso_edicion_estudiante` record SHALL be created
- AND the enrolled student SHALL appear in the enrolled list

#### Scenario: Searchable persona selector

- GIVEN the enrollment form on the edition Show page
- WHEN the user types a search query matching `nombres` or `apellidos`
- THEN matching personas SHALL be suggested (MemberSelector pattern)

### Requirement: Duplicate Prevention

The system MUST prevent enrolling the same persona twice in the same edition.

#### Scenario: Duplicate enrollment rejected

- GIVEN a persona already enrolled in an edition
- WHEN the user attempts to enroll the same persona again
- THEN the system SHALL return a validation error
- AND no duplicate pivot record SHALL be created

### Requirement: Unenroll Student from Edition

The system SHALL allow removing a persona from an edition via hard-delete of the `curso_edicion_estudiante` pivot record.

#### Scenario: Unenroll a student

- GIVEN a persona enrolled in an edition
- WHEN the user triggers unenrollment from the edition Show page
- THEN the pivot record SHALL be deleted
- AND the persona SHALL no longer appear in the enrolled list

#### Scenario: Unenrolling unenrolled student is graceful

- GIVEN a persona not enrolled in the edition
- WHEN the user attempts to unenroll
- THEN the system SHALL respond with an appropriate message (no crash)

### Requirement: List Enrolled Students

The edition Show page SHALL display all enrolled estudiantes with their persona name.

#### Scenario: Empty enrolled list

- GIVEN an edition with no enrolled students
- WHEN the user views the edition Show page
- THEN a message SHALL indicate no students are enrolled

#### Scenario: Enrolled list shows persona names

- GIVEN an edition with multiple enrolled students
- WHEN the user views the edition Show page
- THEN each enrolled student's persona full name SHALL be visible

### Requirement: Permission Gating

All enrollment routes SHALL require `can:gestionar_cursos`.

#### Scenario: Unauthorized receives 403 on enrollment routes

- GIVEN a user without `gestionar_cursos`
- WHEN the user requests any enrollment route
- THEN the response SHALL be HTTP 403
