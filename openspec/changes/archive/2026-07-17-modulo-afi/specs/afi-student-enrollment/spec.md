# AFI Student Enrollment Specification

## Purpose

Enroll personas as AFI students into cohorts with mentor assignment. Support listing, cohort/mentor changes, unenrollment, and multi-cohort enrollment.

## Requirements

### Requirement: Student Enrollment

The system SHALL allow enrolling any `Persona` as an `AfiStudent` into a `Cohorte` with an assigned mentor (any persona from the directorio). A persona MAY be enrolled in multiple cohortes. The system MUST prevent duplicate enrollment of the same persona in the same cohorte.

#### Scenario: Enroll persona in cohorte with mentor

- GIVEN a user with `inscribir_estudiante`
- WHEN the user selects a persona, cohorte, and mentor
- THEN an `AfiStudent` record SHALL be created linking persona → cohorte → mentor

#### Scenario: Same persona in multiple cohortes

- GIVEN a persona already enrolled in Cohorte A
- WHEN the user enrolls the same persona in Cohorte B
- THEN a second `AfiStudent` record SHALL be created

#### Scenario: Prevent duplicate enrollment in same cohorte

- GIVEN a persona already enrolled in a cohorte
- WHEN the user attempts to enroll that persona in the same cohorte
- THEN the system SHALL respond with a validation error

#### Scenario: Mentor can be any persona

- GIVEN any valid persona from the directorio
- WHEN the user assigns that persona as mentor during enrollment
- THEN the mentor assignment SHALL be accepted without role restrictions

### Requirement: Enrollment Management

The system SHALL allow changing an enrolled student's cohorte or mentor, and unenrolling a student (deleting the `AfiStudent` record). The student listing SHALL be searchable by persona name and filterable by cohorte.

#### Scenario: List students by cohorte

- GIVEN enrolled students across multiple cohortes
- WHEN the user filters the estudiantes index by cohorte
- THEN only students in that cohorte SHALL be shown

#### Scenario: Change student's cohorte

- GIVEN an enrolled student in Cohorte A
- WHEN the user updates the student's `cohorte_id` to Cohorte B
- THEN the student's cohorte SHALL be updated

#### Scenario: Change student's mentor

- GIVEN an enrolled student with Mentor A
- WHEN the user updates the student's `mentor_id` to Mentor B
- THEN the student's mentor SHALL be updated

#### Scenario: Unenroll student

- GIVEN an enrolled student
- WHEN the user unenrolls the student
- THEN the `AfiStudent` record SHALL be deleted

#### Scenario: Search students by persona name

- GIVEN enrolled students
- WHEN the user searches by persona name
- THEN only matching students SHALL appear
