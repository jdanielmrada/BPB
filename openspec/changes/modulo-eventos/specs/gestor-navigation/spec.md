# Delta for Gestor Navigation

## ADDED Requirements

### Requirement: Eventos Nav Item

The GestorLayout sidebar SHALL include an "Eventos" navigation item linking to `route('gestor.eventos.index')`. It SHALL appear between "Ministerios" and "Roles y Permisos" in the `navItems` array. The item SHALL use a `Calendar` icon (Lucide) and SHALL be visible only to users with the `ver_eventos` permission.

#### Scenario: Eventos placed between Ministerios and Roles

- GIVEN the GestorLayout renders its sidebar
- WHEN the nav items array is constructed
- THEN "Eventos" SHALL appear after "Ministerios" and before "Roles y Permisos"
- AND the link SHALL point to `route('gestor.eventos.index')`

#### Scenario: Admin sees Eventos nav item

- GIVEN a user authenticated with role `admin` (has `ver_eventos`)
- WHEN GestorLayout renders
- THEN the "Eventos" nav item SHALL be visible

#### Scenario: Profesor sees Eventos nav item

- GIVEN a user authenticated with role `profesor` (has `ver_eventos`)
- WHEN GestorLayout renders
- THEN the "Eventos" nav item SHALL be visible

#### Scenario: Estudiante sees Eventos nav item

- GIVEN a user authenticated with role `estudiante` (has `ver_eventos`)
- WHEN GestorLayout renders
- THEN the "Eventos" nav item SHALL be visible

---

### Requirement: Eventos Active State

The "Eventos" nav item SHALL highlight with the active visual state when the current route matches any `gestor.eventos.*` route.

#### Scenario: Nav highlights on eventos pages

- GIVEN a user with `ver_eventos` navigates to any `gestor.eventos.*` route
- WHEN GestorLayout renders
- THEN the "Eventos" nav item SHALL display the active highlight state

#### Scenario: Nav does NOT highlight on non-eventos pages

- GIVEN a user navigates to `gestor.ministerios.index`
- WHEN GestorLayout renders
- THEN the "Eventos" nav item SHALL display the inactive state
