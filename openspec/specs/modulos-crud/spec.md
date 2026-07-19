# Módulos CRUD Specification

## Purpose

Gestor management of AFI módulos (subjects) belonging to levels. Each módulo is a subject area within a level — distinct from `afi_courses` (sporadic specializations). Example módulos for Fórmate: Sanidad Interior, Vida Familiar, Liderazgo, Casas de Bendición.

## Requirements

### Requirement: Module CRUD

The system SHALL provide full CRUD for AFI módulos via `gestor.modulos.*` routes gated by `can:gestionar_modulos`. Each módulo MUST have: `nombre` (string, required), `descripcion` (string, nullable), `afi_level_id` (FK to `afi_levels`, required). A módulo SHALL belong to exactly one level.

#### Scenario: Create module with level

- GIVEN a user with `gestionar_modulos` and an existing AFI level
- WHEN the user submits valid nombre, descripcion, and afi_level_id
- THEN the módulo SHALL be created and linked to the selected level

#### Scenario: List modules grouped by level

- GIVEN multiple módulos across different levels
- WHEN the user views the módulos index
- THEN módulos SHALL be displayed grouped by their parent level name

#### Scenario: Edit module

- GIVEN an existing módulo
- WHEN the user updates nombre, descripcion, or afi_level_id
- THEN the changes SHALL be persisted

#### Scenario: Delete module with no proyectos

- GIVEN a módulo with zero proyectos
- WHEN the user deletes the módulo
- THEN the módulo SHALL be removed

#### Scenario: Cannot delete module with proyectos

- GIVEN a módulo that has at least one proyecto
- WHEN the user attempts deletion
- THEN the system SHALL respond with a validation error

#### Scenario: Reassign module to a different level

- GIVEN an existing módulo in Level A
- WHEN the user changes afi_level_id to Level B
- THEN the módulo SHALL be reassigned to Level B

### Requirement: Permission Gating

The system MUST require `gestionar_modulos` for all `gestor.modulos.*` routes.

#### Scenario: Unauthorized user receives 403

- GIVEN a user without `gestionar_modulos`
- WHEN the user requests any `gestor.modulos.*` route
- THEN the response SHALL be HTTP 403
