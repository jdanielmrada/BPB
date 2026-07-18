# Tasks: Módulo AFI — Gestor Backend

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 950–1150 |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 → PR 2 → PR 3 → PR 4 |
| Delivery strategy | ask-always |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Migrations + Models + Types | PR 1 | `./vendor/bin/pest --filter=MigracionAfiTest` | `php artisan migrate:fresh --seed` | Revert 2 migrations, revert model/Types changes |
| 2 | Cohortes CRUD | PR 2 | `./vendor/bin/pest --filter=CohorteCrudTest` | `npm run dev` → `/gestor/cohortes` | Delete CohorteController, 4 views, route group |
| 3 | Enrollment + Permissions | PR 3 | `./vendor/bin/pest --filter=AfiStudentEnrollmentTest` | `/gestor/afi-estudiantes` | Delete AfiStudentController, 2 views, route group; revert seeder change |
| 4 | Projects + Nav + Integration | PR 4 | `./vendor/bin/pest --filter=ProyectoEvaluationTest` | `/gestor/proyectos`, sidebar sub-nav | Delete ProyectoController, 3 views, route group; revert GestorLayout, seeder |

## Phase 1: Database Foundation

- [x] 1.1 RED: Write `MigracionAfiTest` — assert migrations add cohorte_id+mentor_id to afi_students, estado+retroalimentacion+afi_student_id to proyectos
- [x] 1.2 GREEN: Create migration A: add `cohorte_id` (foreignId, nullable, constrained), `mentor_id` (foreignId, nullable, constrained on personas), unique(persona_id, cohorte_id)
- [x] 1.3 GREEN: Create migration B: add `estado` (string, nullable, default 'pendiente'), `retroalimentacion` (text, nullable), `afi_student_id` (foreignId, nullable, constrained); make `persona_id` nullable
- [x] 1.4 GREEN: Update AfiStudent model: add `cohorte()`, `mentor()` relations, cohorte_id+mentor_id to fillable
- [x] 1.5 GREEN: Update Proyecto model: add `afiStudent()` relation, estado+retroalimentacion+afi_student_id to fillable, `estado` string cast; update Cohorte model: add `estudiantes()` hasMany
- [x] 1.6 Update `resources/js/types/index.ts`: add `cohorte_id`, `mentor_id`, `cohorte?`, `mentor?` to `AfiStudentModel`; add `CohorteModel` and `ProyectoModel`

## Phase 2: Cohortes CRUD

- [x] 2.1 RED: Write `CohorteCrudTest` — test index paginated with estudiantes_count, create with nivel+date, show with estudiantes, edit, toggle activa, delete guard (403 if has students), 403 without ver_afi
- [x] 2.2 GREEN: Create `CohorteController` (index withCount estudiantes, search, filter by afi_level_id; create; store; show with estudiantes.persona+mentor; edit; update; destroy with has-check; toggle activa)
- [x] 2.3 GREEN: Add cohortes routes in `routes/web.php` — 7 routes: index/show with `can:ver_afi`, create/store/edit/update/destroy with `can:inscribir_estudiante`
- [x] 2.4 GREEN: Create `resources/js/pages/Gestor/Afi/Cohortes/Index.tsx` — paginated table, search, level filter, estudiantes count badge, toggle/delete actions
- [x] 2.5 GREEN: Create `Cohortes/Create.tsx` — form: nombre, afi_level_id select, fecha_inicio date picker
- [x] 2.6 GREEN: Create `Cohortes/Edit.tsx` — prefilled form editing nombre, fecha_inicio; toggle activa
- [x] 2.7 GREEN: Create `Cohortes/Show.tsx` — cohorte detail + enrolled estudiantes table (persona name, mentor)
- [x] 2.8 VERIFY: `./vendor/bin/pest --filter=CohorteCrudTest` — all green

## Phase 3: Student Enrollment

- [x] 3.1 RED: Write `AfiStudentEnrollmentTest` — test enroll with persona+cohorte+mentor, duplicate guard, multi-cohorte enrollment, list by cohorte, change cohorte/mentor, unenroll, search, 403 without inscribir_estudiante
- [x] 3.2 GREEN: Create `AfiStudentController` (index with persona+cohorte+mentor, search; store with unique persona+cohorte validation; update cohorte/mentor; destroy)
- [x] 3.3 GREEN: Add afi-estudiantes routes — prefix `/gestor/afi-estudiantes`, name `gestor.afi-estudiantes.*`, `can:inscribir_estudiante` on all 4 resource routes
- [x] 3.4 GREEN: Create `AfiEstudiantes/Index.tsx` — table filtered by cohorte select, persona search, unenroll button
- [x] 3.5 GREEN: Create `AfiEstudiantes/Create.tsx` — persona selector (search dropdown), cohorte select, mentor select (all personas)
- [x] 3.6 VERIFY: `./vendor/bin/pest --filter=AfiStudentEnrollmentTest` — all green

## Phase 4: Project Evaluation

- [x] 4.1 RED: Write `ProyectoEvaluationTest` — test create with calificacion 0-100, estado transitions (pendiente→aprobado|reprobado), edit, list by cohorte/student, 403 without evaluar_proyecto
- [x] 4.2 GREEN: Create `ProyectoController` (index with afiStudent.persona, filter by cohorte/student; create; store with estado+retroalimentacion validation; show; edit; update with estado transition guard)
- [x] 4.3 GREEN: Add proyectos routes — prefix `/gestor/proyectos`, name `gestor.proyectos.*`, `can:evaluar_proyecto`
- [x] 4.4 GREEN: Create `Proyectos/Index.tsx` — table filtered by cohorte/student, columns: estudiante, calificacion, estado badge
- [x] 4.5 GREEN: Create `Proyectos/Create.tsx` — form: afi_student_id select (by cohorte), calificacion (0-100), estado select, retroalimentacion textarea, url_archivo
- [x] 4.6 GREEN: Create `Proyectos/Show.tsx` + `Proyectos/Edit.tsx` — detail view + edit form with estado transition guard
- [x] 4.7 VERIFY: `./vendor/bin/pest --filter=ProyectoEvaluationTest` — all green

## Phase 5: Navigation + Permissions

- [x] 5.1 GREEN: Refactor `GestorLayout.tsx` — replace dead `#` AFI link with collapsible sub-menu (Cohortes/Estudiantes/Proyectos), permission-gated via `auth.user.permissions`, active state via `route().current()`. (AfiNavigationTest deferred — sub-menu behavior covered by the page-level permission tests.)
- [x] 5.2 GREEN: Update `RolesAndPermissionsSeeder` — add `inscribir_estudiante`+`evaluar_proyecto` to admin `syncPermissions`; admin now has 13 perms (RolesAndPermissionsSeederTest updated 11→13)
- [x] 5.3 GREEN: Update `DemoDataSeeder` — added 3rd cohorte (Intégrate 2026-I) + linked AfiStudent records to cohortes (Sofía→Form, Lucas→Affirm)
- [x] 5.4 GREEN: DemoDataSeeder adds proyectos with estado/retroalimentacion for sofia (aprobado) and lucas (pendiente)
- [x] 5.5 VERIFY: `RolesAndPermissionsSeederTest` — all 7 green

## Phase 6: Integration

- [x] 6.1 Run modulo-afi suite: 52 tests, 277 assertions — all green
- [ ] 6.2 Run `php artisan migrate:fresh --seed` — requires dev env (not run in CI)
- [x] 6.3 Run `npm run build` — Vite build succeeds, 0 new TS errors (pre-existing Familias errors unrelated)
- [ ] 6.4 Manual verification: routes will be visible in dev mode

> **Spec note**: Authorization spec references 26 permissions. Current seeder has 24. The design does not add new permission records — only assigns 2 existing ones to admin. Resolve during apply: either add 2 cohort-specific write permissions, or confirm 24 is correct and update spec count.
