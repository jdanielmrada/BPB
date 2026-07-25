# Delta for Gestor Navigation

## MODIFIED Requirements

### Requirement: AFI Section with Sub-Navigation

The GestorLayout sidebar SHALL include an "Academia AFI" collapsible section with permission-gated sub-items:
- **Cohortes** — `route('gestor.cohortes.index')`, visible when user has `ver_afi`
- **Estudiantes** — `route('gestor.afi-estudiantes.index')`, visible when user has `inscribir_estudiante`
- **Proyectos** — `route('gestor.proyectos.index')`, visible when user has `evaluar_proyecto`
- **Niveles** — `route('gestor.niveles.index')`, visible when user has `gestionar_niveles`
- **Módulos** — `route('gestor.modulos.index')`, visible when user has `gestionar_modulos`
- **Cursos** — `route('gestor.cursos.index')`, visible when user has `gestionar_cursos`, icon `BookOpen`

The parent "Academia AFI" label SHALL be visible if the user has ANY of the six permissions. The `isAfiOpen` initial state SHALL also expand for `gestor.cursos.*` routes.
(Previously: 5 sub-items; now 6 with Cursos between Módulos and the end)

#### Scenario: Admin sees all 6 AFI sub-items

- GIVEN a user with role `admin` (has all 6 AFI permissions including `gestionar_cursos`)
- WHEN GestorLayout renders
- THEN "Academia AFI" SHALL be visible with sub-items: Cohortes, Estudiantes, Proyectos, Niveles, Módulos, Cursos
- AND "Cursos" SHALL appear between "Módulos" and the end of the list

#### Scenario: Profesor does NOT see Cursos

- GIVEN a user with role `profesor` (has `ver_afi` only, lacks `gestionar_cursos`)
- WHEN GestorLayout renders
- THEN "Cursos" sub-item SHALL NOT be visible
- AND only "Cohortes" SHALL be visible under AFI

#### Scenario: Estudiante does NOT see Cursos

- GIVEN a user with role `estudiante`
- WHEN GestorLayout renders
- THEN "Academia AFI" SHALL NOT be visible

### Requirement: AFI Active State

All AFI sub-items SHALL highlight with active visual state (`bg-blue-500/30 text-white` for sub-items, `bg-blue-600 text-white` for parent) when the current route matches their route group. The parent "Academia AFI" label SHALL also show active state when any sub-item is active. The `isAfiOpen` initial state SHALL include `gestor.cursos.*`.
(Previously: active state covered 5 sub-items; now extends to 6 including Cursos)

#### Scenario: Active state on Cursos

- GIVEN a user with `gestionar_cursos` navigates to `gestor.cursos.index`
- WHEN GestorLayout renders
- THEN the "Cursos" sub-item SHALL display active highlight
- AND the AFI section SHALL be expanded (`isAfiOpen = true`)

#### Scenario: isAfiOpen expands for cursos routes

- GIVEN a user navigates to any `gestor.cursos.*` route (index, create, show, edit)
- WHEN GestorLayout mounts
- THEN `isAfiOpen` SHALL initialize to `true`

#### Scenario: Active state follows route changes

- GIVEN a user navigates from módulos to cursos
- WHEN GestorLayout re-renders
- THEN the active highlight SHALL move from "Módulos" to "Cursos"
