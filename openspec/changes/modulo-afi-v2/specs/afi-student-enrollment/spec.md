# Delta for AFI Student Enrollment

## ADDED Requirements

### Requirement: Mass Enrollment

The system SHALL accept an array of `persona_ids` in a single enrollment request to `AfiStudentController::store`. Each persona_id in the array SHALL be enrolled into the specified cohorte, skipping any that are already enrolled. The operation SHALL be wrapped in a database transaction — if any individual enrollment fails validation, the entire batch SHALL roll back.

#### Scenario: Enroll multiple personas at once

- GIVEN a user with `inscribir_estudiante`, a valid cohorte_id, and 3 persona_ids
- WHEN the user submits the enrollment request
- THEN 3 `AfiStudent` records SHALL be created with `mentor_id` set to the cohorte's `profesor_id`

#### Scenario: Mass enrollment skips existing duplicates

- GIVEN one persona already enrolled in the target cohorte among the submitted persona_ids
- WHEN the user submits the enrollment request
- THEN the duplicate SHALL be skipped and the remaining personas SHALL be enrolled

#### Scenario: Transaction rolls back on invalid persona_id

- GIVEN a batch of persona_ids where one does not exist
- WHEN the user submits the enrollment request
- THEN NO `AfiStudent` records SHALL be created and the system SHALL return a validation error

### Requirement: Professor Auto-Assignment

The system SHALL auto-assign the cohorte's `profesor_id` as the `mentor_id` when enrolling a student. The user SHALL NOT manually select a mentor during enrollment.

#### Scenario: Professor auto-assigned from cohorte

- GIVEN a cohorte with `profesor_id` set to persona #5
- WHEN the user enrolls a student in that cohorte
- THEN the `AfiStudent.mentor_id` SHALL be set to 5 automatically

#### Scenario: Cohort without professor assigns null mentor

- GIVEN a cohorte with `profesor_id` null
- WHEN the user enrolls a student in that cohorte
- THEN the `AfiStudent.mentor_id` SHALL be null

## MODIFIED Requirements

### Requirement: Student Enrollment

The system SHALL allow enrolling one or more `Personas` as `AfiStudents` into a `Cohorte`. The enrollment create form SHALL use a server-side persona search endpoint (`GET /gestor/personas/search?q=`, min 4 chars) for persona selection, presented as a multi-select UI. The mentor SHALL be auto-assigned from the cohorte's `profesor_id` at enrollment time — no manual mentor selection SHALL be present. A persona MAY be enrolled in multiple cohortes. The system MUST prevent duplicate enrollment of the same persona in the same cohorte.
(Previously: single-persona enrollment with manual mentor dropdown; persona search was client-side filtering of a preloaded list — now replaced by server-side search with 4-char minimum)

#### Scenario: Enroll persona in cohorte with auto-assigned mentor

- GIVEN a user with `inscribir_estudiante` and a cohorte with `profesor_id` set
- WHEN the user selects a persona via server search and submits the cohorte
- THEN an `AfiStudent` record SHALL be created with `mentor_id` set to the cohorte's `profesor_id`

#### Scenario: Same persona in multiple cohortes

- GIVEN a persona already enrolled in Cohorte A
- WHEN the user enrolls the same persona in Cohorte B
- THEN a second `AfiStudent` record SHALL be created

#### Scenario: Prevent duplicate enrollment in same cohorte

- GIVEN a persona already enrolled in a cohorte
- WHEN the user attempts to enroll that persona in the same cohorte
- THEN the system SHALL respond with a validation error

#### Scenario: Persona search requires 4+ characters

- GIVEN the enrollment create form is open
- WHEN the user types fewer than 4 characters in the persona search field
- THEN no search request SHALL be sent and no results SHALL appear
