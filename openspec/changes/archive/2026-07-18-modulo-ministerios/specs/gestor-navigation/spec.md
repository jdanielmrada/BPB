# Gestor Navigation Specification — Delta

## ADDED Requirements

### Requirement: Ministerios Nav Item

The GestorLayout sidebar SHALL include a "Ministerios" navigation item linking to `route('gestor.ministerios.index')`. It SHALL appear between "Familias" and "Roles y Permisos" in the `navItems` array. The item SHALL use a `Church` icon (Lucide).

#### Scenario: Ministerios placed between Familias and Roles

- **GIVEN** the GestorLayout renders its sidebar
- **WHEN** the nav items array is constructed
- **THEN** "Ministerios" SHALL appear after "Familias" and before "Roles y Permisos"
- **AND** the link SHALL point to `route('gestor.ministerios.index')`

#### Scenario: Admin sees Ministerios nav item

- **GIVEN** a user authenticated with role `admin` (has `ver_ministerios`)
- **WHEN** GestorLayout renders
- **THEN** the "Ministerios" nav item SHALL be visible

#### Scenario: Profesor does NOT see Ministerios nav item

- **GIVEN** a user authenticated with role `profesor` (lacks `ver_ministerios`)
- **WHEN** GestorLayout renders
- **THEN** the "Ministerios" nav item SHALL NOT be visible

#### Scenario: Estudiante does NOT see Ministerios nav item

- **GIVEN** a user authenticated with role `estudiante` (lacks `ver_ministerios`)
- **WHEN** GestorLayout renders
- **THEN** the "Ministerios" nav item SHALL NOT be visible

---

### Requirement: Ministerios Active State

The "Ministerios" nav item SHALL highlight with the active visual state (`bg-blue-600 text-white`) when the current route matches any `gestor.ministerios.*` route.

#### Scenario: Nav highlights on ministerios pages

- **GIVEN** a user with `ver_ministerios` navigates to any `gestor.ministerios.*` route
- **WHEN** GestorLayout renders
- **THEN** the "Ministerios" nav item SHALL display the active highlight state (`bg-blue-600 text-white`)

#### Scenario: Nav does NOT highlight on non-ministerios pages

- **GIVEN** a user navigates to `gestor.familias.index`
- **WHEN** GestorLayout renders
- **THEN** the "Ministerios" nav item SHALL display the inactive state (`text-slate-300`)
