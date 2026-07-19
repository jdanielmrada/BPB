# Niveles CRUD Specification

## Purpose

Gestor management of AFI levels (Afírmate, Fórmate, Intégrate). Each level is a parent grouping for cohortes and módulos within the AFI system.

## Requirements

### Requirement: Level CRUD

The system SHALL provide full CRUD for AFI levels via `gestor.niveles.*` routes gated by `can:gestionar_niveles`. Each level MUST have: `nombre` (string, required, unique), `descripcion` (string, nullable), `orden` (integer, required, for display sorting).

#### Scenario: Create level

- GIVEN a user with `gestionar_niveles`
- WHEN the user submits valid nombre, descripcion, and orden
- THEN the level SHALL be created and appear in the ordered listing

#### Scenario: List levels ordered by orden

- GIVEN multiple levels with different orden values
- WHEN the user views the niveles index
- THEN levels SHALL be displayed sorted by `orden` ascending

#### Scenario: Edit level

- GIVEN an existing level
- WHEN the user updates nombre, descripcion, or orden
- THEN the changes SHALL be persisted

#### Scenario: Delete level with no dependencies

- GIVEN a level with zero cohortes and zero módulos
- WHEN the user deletes the level
- THEN the level SHALL be removed

#### Scenario: Cannot delete level with cohortes or módulos

- GIVEN a level that has at least one cohorte or one módulo
- WHEN the user attempts deletion
- THEN the system SHALL respond with a validation error

#### Scenario: Reorder levels

- GIVEN multiple levels
- WHEN the user changes the orden value of a level
- THEN the listing SHALL reflect the new sort order

### Requirement: Permission Gating

The system MUST require `gestionar_niveles` for all `gestor.niveles.*` routes.

#### Scenario: Unauthorized user receives 403

- GIVEN a user without `gestionar_niveles`
- WHEN the user requests any `gestor.niveles.*` route
- THEN the response SHALL be HTTP 403
