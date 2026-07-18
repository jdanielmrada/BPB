# Proposal: Módulo AFI — Gestor Backend

## Intent

Build the complete gestor/admin backend for AFI (Academia de Formación Integral). Public pages exist (3 levels, 11 courses, testimonials), but the gestor side has zero controllers, routes, or views — all AFI management is currently impossible from the admin panel.

## Scope

### In Scope
- **Cohortes CRUD**: CohorteController + Inertia/React views (index, create, edit). Cohorte belongs to AfiLevel; no cupo máximo.
- **Estudiante Enrollment**: AfiStudentController — enroll Persona into a Cohorte, assign mentor (any persona), unenroll. Index grouped by cohorte.
- **Proyecto Evaluation**: ProyectoController — evaluate per-student projects: numeric grade (1–100), status (pendiente/aprobado/reprobado), feedback text, file URL.
- **Permissions**: Assign `inscribir_estudiante` + `evaluar_proyecto` to admin role (permissions already seeded but unassigned).
- **GestorLayout**: Fix "Academia AFI" dead link (`#`) → point to cohortes index, add permission-gated sub-nav: Cohortes, Estudiantes, Proyectos.
- **Migrations**: Add `cohorte_id` + `mentor_id` to `afi_students`; add `estado` + `retroalimentacion` to `proyectos`; refactor `proyectos.persona_id` → `afi_student_id`.

### Out of Scope
- Modifying public AFI pages
- Student self-service portal
- Automated cohorte progression
- Notification system

## Capabilities

### New Capabilities
- `cohortes-crud`: Gestor management of AFI cohorts (create, list, edit, delete, toggle active)
- `afi-student-enrollment`: Enroll/unenroll personas as AFI students into cohorts with mentor assignment
- `proyecto-evaluation`: Evaluate student projects with grade, status, feedback, and file attachment

### Modified Capabilities
- `authorization`: Extend permission map with `inscribir_estudiante` and `evaluar_proyecto` routes; assign both to admin role
- `gestor-navigation`: Replace "Academia AFI" dead link with working gestor AFI entry point; add permission-gated sub-navigation

## Approach

Standard Laravel CRUD pattern matching existing gestor modules (personas, familias):
- **Backend**: CohorteController, AfiStudentController, ProyectoController — each with resourceful methods, FormRequest validation, `can:` middleware on all routes.
- **Frontend**: Inertia/React pages under `resources/js/pages/Gestor/Afi/` — Index tables with filtering, Create/Edit forms with persona/cohorte/level dropdowns.
- **Models**: Fillable arrays, relationship methods, type-safe TS interfaces in `resources/js/types/index.ts`.
- **Migrations**: Two new migrations (one per table) — additive columns only, no destructive changes.
- **Routes**: `gestor.cohortes.*`, `gestor.afi-estudiantes.*`, `gestor.proyectos.*` in `routes/gestor.php`.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/Http/Controllers/Gestor/` | New | 3 controllers |
| `app/Models/AfiStudent.php` | Modified | Add cohorte + mentor relations |
| `app/Models/Proyecto.php` | Modified | Add estado + feedback; refactor FK to afi_student |
| `app/Models/Cohorte.php` | Modified | Add students relation |
| `resources/js/pages/Gestor/Afi/` | New | ~9 React page components |
| `resources/js/layouts/GestorLayout.tsx` | Modified | Fix AFI link, add sub-nav |
| `resources/js/types/index.ts` | Modified | Add Cohorte, Proyecto TS interfaces |
| `routes/gestor.php` | Modified | 3 new route groups |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modified | Assign 2 permissions to admin |
| `database/migrations/` | New | 2 new migrations |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Proyecto FK migration (persona_id → afi_student_id) loses existing demo data | Low | No production data exists; run in transaction, verify FK integrity post-migration |
| Permission churn breaks existing ver_afi access | Low | Add new permissions to map without touching existing assignments; test admin + profesor still see public AFI |
| GestorLayout sidebar grows unwieldy | Med | AFI gets a collapsible sub-menu — does not add top-level items |

## Rollback Plan

1. Revert both migrations (`php artisan migrate:rollback --step=2`)
2. Revert seed changes by re-running `RolesAndPermissionsSeeder` (idempotent via `firstOrCreate`)
3. Revert GestorLayout to previous `#` href for AFI
4. Delete 3 controllers + route groups + React pages

## Dependencies

- Existing `afi_levels`, `cohortes`, `afi_students`, `proyectos` tables and seeders
- Spatie permission system + `Gate::before` superadmin bypass
- Existing `Persona` model for enroll/mentor lookups

## Success Criteria

- [ ] Admin can create, list, edit cohortes per level
- [ ] Admin can enroll a Persona as AfiStudent in a cohorte with mentor
- [ ] Admin can submit a project evaluation (grade + status + feedback)
- [ ] `inscribir_estudiante` and `evaluar_proyecto` appear in admin role permissions
- [ ] "Academia AFI" sidebar link navigates to cohortes index (not `#`)
- [ ] Superadmin bypass (`Gate::before`) covers all new AFI routes
- [ ] All new controllers pass Pest feature tests with permission enforcement
