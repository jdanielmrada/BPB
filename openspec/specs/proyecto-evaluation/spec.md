# Proyecto Evaluation Specification

## Purpose

Evaluate AFI student projects with numeric grades, status tracking, feedback, file attachments, and module-driven cascading selection.

## Requirements

### Requirement: Project Evaluation CRUD

The system SHALL allow users with `evaluar_proyecto` to create and edit project evaluations for enrolled `AfiStudents`. Each evaluation MUST have: `modulo_id` (FK `modulos`, required at creation), `calificacion` (integer 0–100), `estado` (enum: pendiente, aprobado, reprobado), `retroalimentacion` (text, required), and `archivo_url` (nullable string). The create form SHALL present cascading selects: módulo → cohorte → student. Estado transitions: `pendiente` → `aprobado` or `reprobado`. Once set to aprobado/reprobado, estado SHALL NOT return to pendiente.
(Previously: proyectos had no modulo_id; form had direct cohorte → student selection without module-driven filtering)

#### Scenario: Submit evaluation for student

- GIVEN a user with `evaluar_proyecto` and an enrolled AfiStudent
- WHEN the user selects a módulo, then a cohorte, then the student, and submits calificacion, estado, and retroalimentacion
- THEN the project evaluation SHALL be created with modulo_id set

#### Scenario: Validation: calificacion 0–100

- GIVEN a project evaluation form
- WHEN the user submits calificacion outside 0–100
- THEN the system SHALL respond with a validation error

#### Scenario: Estado transitions

- GIVEN a project with estado `pendiente`
- WHEN the user updates estado to `aprobado` or `reprobado`
- THEN the estado SHALL be updated

#### Scenario: Edit evaluation

- GIVEN an existing project evaluation
- WHEN the user updates calificacion or retroalimentacion
- THEN the changes SHALL be persisted

### Requirement: Evaluation Listing

The system SHALL list project evaluations filterable by módulo, cohorte, or by individual student. Each listing SHALL show calificacion, estado, módulo name, and student persona name.
(Previously: listing was filterable by cohorte or student only; no módulo column or filter)

#### Scenario: List projects by cohorte

- GIVEN multiple evaluations across students in a cohorte
- WHEN the user filters proyectos by that cohorte
- THEN only evaluations for students in that cohorte SHALL be shown

#### Scenario: List projects by module

- GIVEN multiple evaluations linked to different módulos
- WHEN the user filters proyectos by a specific módulo
- THEN only evaluations for that módulo SHALL be shown

#### Scenario: List projects by student

- GIVEN an AfiStudent with evaluations
- WHEN the user filters by that student
- THEN only that student's evaluations SHALL be shown

#### Scenario: View project detail

- GIVEN a project evaluation
- WHEN the user views its detail
- THEN calificacion, estado, módulo name, retroalimentacion, and archivo_url SHALL be displayed

### Requirement: Project-to-Module Chain

The system SHALL require each proyecto to be linked to a módulo via `modulo_id` (FK `modulos`, required at creation). The project chain SHALL be: Módulo → Level → Cohorte → Student. Selecting a módulo SHALL filter available cohortes to only those whose level matches the módulo's parent level. Selecting a cohorte SHALL filter available students to only those enrolled in that cohorte.

#### Scenario: Create project with module

- GIVEN a user with `evaluar_proyecto`
- WHEN the user selects a módulo, then a cohorte, then a student, and submits calificacion, estado, and retroalimentacion
- THEN the proyecto SHALL be created with `modulo_id` set

#### Scenario: Module selector filters available cohortes by level

- GIVEN módulo "Sanidad Interior" belonging to level "Fórmate"
- WHEN the user selects that módulo in the create form
- THEN only cohortes whose `nivel` is "Fórmate" SHALL appear in the cohorte dropdown

#### Scenario: Cohorte selector filters available students

- GIVEN the user has selected a módulo and a cohorte
- WHEN the cohorte is selected
- THEN only `AfiStudents` enrolled in that cohorte SHALL appear in the student dropdown
