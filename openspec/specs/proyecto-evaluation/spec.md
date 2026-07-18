# Proyecto Evaluation Specification

## Purpose

Evaluate AFI student projects with numeric grades, status tracking, feedback, and file attachments.

## Requirements

### Requirement: Project Evaluation CRUD

The system SHALL allow users with `evaluar_proyecto` to create and edit project evaluations for enrolled `AfiStudents`. Each evaluation MUST have: `calificacion` (integer 0–100), `estado` (enum: pendiente, aprobado, reprobado), `retroalimentacion` (text, required), and `archivo_url` (nullable string). Estado transitions: `pendiente` → `aprobado` or `reprobado`. Once set to aprobado/reprobado, estado SHALL NOT return to pendiente.

#### Scenario: Submit evaluation for student

- GIVEN a user with `evaluar_proyecto` and an enrolled AfiStudent
- WHEN the user submits calificacion, estado, and retroalimentacion
- THEN the project evaluation SHALL be created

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

The system SHALL list project evaluations filterable by cohorte or by individual student. Each listing SHALL show calificacion, estado, and student persona name.

#### Scenario: List projects by cohorte

- GIVEN multiple evaluations across students in a cohorte
- WHEN the user filters proyectos by that cohorte
- THEN only evaluations for students in that cohorte SHALL be shown

#### Scenario: List projects by student

- GIVEN an AfiStudent with evaluations
- WHEN the user filters by that student
- THEN only that student's evaluations SHALL be shown

#### Scenario: View project detail

- GIVEN a project evaluation
- WHEN the user views its detail
- THEN calificacion, estado, retroalimentacion, and archivo_url SHALL be displayed
