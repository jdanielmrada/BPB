# Gestor Navigation Specification

## Purpose

Define the GestorLayout sidebar navigation items, their ordering, and permission-based visibility gating.

## Requirements

### Requirement: Familias Nav Item

The GestorLayout sidebar SHALL include a "Familias" navigation item linking to `/gestor/familias`. It SHALL appear between "Personas" and "Roles y Permisos" in the nav items array. The item SHALL use a `Users` icon (Lucide).

#### Scenario: Familias placed between Personas and Roles

- **GIVEN** the GestorLayout renders its sidebar
- **WHEN** the nav items array is constructed
- **THEN** "Familias" SHALL appear after "Personas" and before "Roles y Permisos"
- **AND** the link SHALL point to `/gestor/familias`

---

### Requirement: Permission Gating

The "Familias" nav item SHALL only be visible to users who have the `ver_familias` permission. Users without `ver_familias` SHALL NOT see the nav item.

#### Scenario: Admin sees Familias nav item

- **GIVEN** a user authenticated with role `admin` (has `ver_familias`)
- **WHEN** GestorLayout renders
- **THEN** the "Familias" nav item SHALL be visible

#### Scenario: Profesor sees Familias nav item

- **GIVEN** a user authenticated with role `profesor` (has `ver_familias`)
- **WHEN** GestorLayout renders
- **THEN** the "Familias" nav item SHALL be visible

#### Scenario: Estudiante does NOT see Familias nav item

- **GIVEN** a user authenticated with role `estudiante` (lacks `ver_familias`)
- **WHEN** GestorLayout renders
- **THEN** the "Familias" nav item SHALL NOT be visible

---

### Requirement: Active State

The "Familias" nav item SHALL highlight with the active visual state when the current route matches any `gestor.familias.*` route.

#### Scenario: Nav highlights on familias pages

- **GIVEN** a user with `ver_familias` navigates to any `gestor.familias.*` route
- **WHEN** GestorLayout renders
- **THEN** the "Familias" nav item SHALL display the active highlight state
