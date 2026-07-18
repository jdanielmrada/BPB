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

---

### Requirement: AFI Section with Sub-Navigation

The GestorLayout sidebar SHALL include an "Academia AFI" section with permission-gated sub-items:
- **Cohortes** — links to `/gestor/cohortes`, visible when user has `ver_afi`
- **Estudiantes** — links to `/gestor/afi-estudiantes`, visible when user has `inscribir_estudiante`
- **Proyectos** — links to `/gestor/proyectos`, visible when user has `evaluar_proyecto`

The parent "Academia AFI" label SHALL be visible if the user has ANY of the three permissions. The dead `#` href on the existing AFI link SHALL be replaced with `/gestor/cohortes`.

#### Scenario: Admin sees all 3 AFI sub-items

- **GIVEN** a user with role `admin` (has `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`)
- **WHEN** GestorLayout renders
- **THEN** "Academia AFI" SHALL be visible with sub-items: Cohortes, Estudiantes, Proyectos

#### Scenario: Profesor sees only Cohortes

- **GIVEN** a user with role `profesor` (has `ver_afi` only)
- **WHEN** GestorLayout renders
- **THEN** "Academia AFI" SHALL be visible with only "Cohortes" sub-item
- **AND** Estudiantes and Proyectos SHALL NOT be visible

#### Scenario: Estudiante sees no AFI items

- **GIVEN** a user with role `estudiante`
- **WHEN** GestorLayout renders
- **THEN** "Academia AFI" SHALL NOT be visible

---

### Requirement: AFI Active State

All AFI sub-items SHALL highlight with the active visual state when the current route matches their respective route group. The parent "Academia AFI" label SHALL also show active state when any sub-item is active.

#### Scenario: Active state on current AFI section

- **GIVEN** a user navigates to `gestor.cohortes.index`
- **WHEN** GestorLayout renders
- **THEN** the "Cohortes" sub-item SHALL display active highlight
- **AND** the "Academia AFI" parent label SHALL display active highlight

#### Scenario: Active state follows route changes

- **GIVEN** a user navigates from cohortes to estudiantes
- **WHEN** GestorLayout re-renders
- **THEN** the active highlight SHALL move from "Cohortes" to "Estudiantes"
