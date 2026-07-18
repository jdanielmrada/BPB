# Design: Módulo AFI — Gestor Backend

## Technical Approach

Three new gestor controllers (CohorteController, AfiStudentController, ProyectoController) following existing `PersonaController`/`FamiliaController` patterns: inline Request validation, Inertia render with typed props, `can:` middleware per route, redirect-with-flash. Two additive migrations extend `afi_students` (+cohorte_id, +mentor_id) and `proyectos` (+estado, +retroalimentacion, +afi_student_id). GestorLayout sidebar gains a permission-gated collapsible AFI sub-menu. Seeder assigns `inscribir_estudiante` + `evaluar_proyecto` to admin.

## Architecture Decisions

| # | Choice | Alternatives | Rationale |
|---|--------|-------------|-----------|
| 1 | Routes in `routes/web.php` (as existing gestor routes) | Separate `routes/gestor.php` file | Consistency with existing patterns; no new route file needed |
| 2 | Calificación as `integer` 0-100 | Decimal(5,2) | Spec says integer; existing `proyectos.calificacion` is already integer; no precision needed |
| 3 | `afi_student_id` added to proyectos, `persona_id` retained but made nullable | Drop `persona_id` entirely | Backward compat with existing demo data; `persona_id` ref → AfiStudent.persona_id chain still works; migration non-destructive |
| 4 | Use existing `url_archivo` (not new `archivo_url`) | Add redundant `archivo_url` column | `url_archivo` already serves file-attachment purpose in `proyectos` table; no duplicate needed |
| 5 | `cohorte_id` + `mentor_id` nullable on afi_students | Not-nullable | Existing demo AfiStudents have no cohorte; nullable avoids forced data migration |
| 6 | Unique constraint: `(persona_id, cohorte_id)` on afi_students | No constraint | Prevents duplicate enrollment per cohorte (spec requirement) |

## Data Flow

```
GestorLayout (AFI sub-menu)
  └─ Cohortes/Index → CohorteController.index (withCount estudiantes, filter by afi_level_id)
       └─ Cohortes/Show → CohorteController.show (with estudiantes.persona, estudiantes.mentor)
  └─ AfiEstudiantes/Index → AfiStudentController.index (with persona, cohorte, mentor, filter by cohorte)
       └─ AfiEstudiantes/Create → POST /gestor/afi-estudiantes → create AfiStudent(persona_id, cohorte_id, mentor_id)
  └─ Proyectos/Index → ProyectoController.index (with afiStudent.persona, filter by cohorte/student)
       └─ Proyectos/Edit → PUT /gestor/proyectos/{id} → update calificacion, estado, retroalimentacion
```

## File Changes

| Action | File | Description |
|--------|------|-------------|
| Create | `app/Http/Controllers/Gestor/CohorteController.php` | CRUD: index (withCount estudiantes, search, filter by afi_level_id), create, store, show (with estudiantes), edit, update, destroy (guarded: no delete if estudiantes > 0) |
| Create | `app/Http/Controllers/Gestor/AfiStudentController.php` | index (by cohorte, with persona+mentor, search), store (validate unique persona+cohorte), update (cohorte/mentor), destroy |
| Create | `app/Http/Controllers/Gestor/ProyectoController.php` | index (by cohorte/student, with afiStudent.persona), create, store, show, edit, update (estado transitions: pendiente→aprobado|reprobado only) |
| Modify | `app/Models/Cohorte.php` | Add `estudiantes()`: `hasMany(AfiStudent::class)` |
| Modify | `app/Models/AfiStudent.php` | Add `cohorte_id, mentor_id` to fillable; add `cohorte()`: BelongsTo(Cohorte), `mentor()`: BelongsTo(Persona, 'mentor_id') |
| Modify | `app/Models/Proyecto.php` | Add `estado, retroalimentacion, afi_student_id` to fillable; add `afiStudent()`: BelongsTo(AfiStudent); casts: `estado` string, `calificacion` integer |
| Create | `database/migrations/{timestamp}_add_cohorte_mentor_to_afi_students.php` | Add `cohorte_id` (foreignId, nullable, constrained), `mentor_id` (foreignId, nullable, constrained on personas), unique(‘persona_id’, ‘cohorte_id’) |
| Create | `database/migrations/{timestamp}_add_evaluation_to_proyectos.php` | Add `estado` (string, nullable, default 'pendiente'), `retroalimentacion` (text, nullable), `afi_student_id` (foreignId, nullable, constrained); make `persona_id` nullable |
| Modify | `routes/web.php` | 3 route groups: `cohortes.*` (7 routes, can:ver_afi for read, can:inscribir_estudiante for write), `afi-estudiantes.*` (4 routes, can:inscribir_estudiante), `proyectos.*` (5 routes, can:evaluar_proyecto) |
| Create | `resources/js/pages/Gestor/Afi/Cohortes/Index.tsx` | Paginated table with search, afi_level_id filter, estudiantes count; toggle activa; delete button with guard |
| Create | `resources/js/pages/Gestor/Afi/Cohortes/Create.tsx` | Form: nombre, afi_level_id (select), fecha_inicio (date) |
| Create | `resources/js/pages/Gestor/Afi/Cohortes/Edit.tsx` | Form: edit nombre, fecha_inicio, toggle activa |
| Create | `resources/js/pages/Gestor/Afi/Cohortes/Show.tsx` | Detail: cohorte info + enrolled estudiantes table (persona name, mentor) |
| Create | `resources/js/pages/Gestor/Afi/AfiEstudiantes/Index.tsx` | Table filtered by cohorte (select), search by persona name; unenroll action |
| Create | `resources/js/pages/Gestor/Afi/AfiEstudiantes/Create.tsx` | Enrollment form: persona search/select, cohorte select, mentor select (all personas) |
| Create | `resources/js/pages/Gestor/Afi/Proyectos/Index.tsx` | Table filtered by cohorte/student; columns: estudiante, calificacion, estado badge |
| Create | `resources/js/pages/Gestor/Afi/Proyectos/Create.tsx` | Form: afi_student_id select (by cohorte), calificacion (0-100), estado select, retroalimentacion textarea, url_archivo |
| Create | `resources/js/pages/Gestor/Afi/Proyectos/Show.tsx` | Detail: all fields + student + cohorte info |
| Create | `resources/js/pages/Gestor/Afi/Proyectos/Edit.tsx` | Edit calificacion, retroalimentacion, url_archivo, estado transition |
| Modify | `resources/js/layouts/GestorLayout.tsx` | Replace hardcoded AFI `#` link with collapsible sub-menu (Cohortes/Estudiantes/Proyectos) gated by permissions; active state tracking for sub-items and parent |
| Modify | `resources/js/types/index.ts` | Add: `CohorteModel` (id, nombre, afi_level_id, fecha_inicio, activa, estudiantes_count, level?), `ProyectoModel` (id, calificacion, estado, retroalimentacion, url_archivo, afi_student_id, afi_student?), update `AfiStudentModel` (+cohorte_id, mentor_id, cohorte?, mentor?) |
| Modify | `database/seeders/RolesAndPermissionsSeeder.php` | Add `inscribir_estudiante` and `evaluar_proyecto` to admin's `syncPermissions`; update count comment (24→26) |
| Modify | `database/seeders/DemoDataSeeder.php` | Update existing AfiStudent creates to include `cohorte_id`; add demo proyectos with estado/retroalimentacion |

## Testing Strategy

| Layer | What | Approach |
|-------|------|----------|
| Feature | Cohorte CRUD routes + permission gates | Pest: seed RolesAndPermissionsSeeder, assert 403 without permission, 200 with admin; test delete guard (cohorte with students) |
| Feature | AfiStudent enrollment + duplicate guard | Pest: test store, unique(persona_id+cohorte_id) validation, unenroll cascade, search/filter |
| Feature | Proyecto evaluation + estado transitions | Pest: test calificacion 0-100 validation, estado pendiente→aprobado/reprobado, filter by cohorte |
| Feature | GestorLayout nav rendering | Pest: InertiaPermissionsTest pattern — assert sub-items visible/hidden per role permissions |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No migration required. New migrations are additive and nullable. Seed changes idempotent via `firstOrCreate`/`syncPermissions`.

## Open Questions

- [ ] Should `ProyectoController.destroy` be provided for deleting evaluations? (Not in specs, not in initial design)
