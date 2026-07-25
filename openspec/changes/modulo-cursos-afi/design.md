# Design: Módulo de Gestión de Cursos AFI

## Technical Approach

Extend the existing AFI Gestor module with CRUD for `afi_courses` and nested `curso_ediciones`, following the patterns established by `ModuloController` and `CohorteController`. Three migrations make `afi_courses.afi_level_id` nullable and introduce the editions + enrollment pivot. Three new Gestor controllers mirror the existing structure: flat CRUD for courses, nested CRUD for editions, and a separate enrollment controller for the pivot. Six React views follow the `Gestor/Afi/Modulos/` and `Cohortes/` patterns exactly. One new permission (`gestionar_cursos`) gates all routes; three placeholder `curso_evento_*` perms are seeded but have no implementation. Navigation slot "Cursos" is inserted into the AFI sub-menu between "Módulos" and the list end.

## Architecture Decisions

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Standalone `/ediciones` resource | Simpler routing; loses course context in URL | **Nested `/cursos/{curso}/ediciones`** — editions have no meaning outside a parent course; URL communicates hierarchy |
| Single controller for editions + enrollment | Fewer files | **Separate `CursoEdicionEstudianteController`** — enrollment logic (batch insert, duplicate skip, counts) differs from CRUD; separation keeps each controller focused |
| RESTful delete → cascade editions | Simpler model | **Soft-reject: `ediciones()->exists()` guard** — matches `ModuloController.destroy()` pattern; prevents accidental data loss |
| `cascadeOnDelete` for `afi_level_id` → courses | Auto-cleanup | **`set null`** — courses are valid without a level; protects course data when levels are reorganized |
| New personas-search endpoint for profesor picker | Dedicated endpoint | **Reuse existing `/gestor/personas/search`** — 4-char min, returns `id`, `nombres`, `apellidos`; already built for AFI enrollment |

## Data Flow

```
CursoController (CRUD)
  └── AfiCourse ──→ afi_courses (ediciones() via HasMany)
       └── AfiLevel (level(), set null on FK delete)

CursoEdicionController (nested CRUD)
  └── CursoEdicion ──→ curso_ediciones
       ├── curso() → AfiCourse
       ├── profesor() → Persona (cargos_mentores filter)
       └── estudiantes() → BelongsToMany(Persona) via pivot

CursoEdicionEstudianteController
  └── curso_edicion_estudiante (pivot, unique constraint)
       ├── enroll:  batch-insert persona_ids, skip duplicates, return counts
       └── unenroll: detach single persona
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `database/migrations/..._alter_afi_courses_nullable_level.php` | Create | Make `afi_level_id` nullable, change FK to `set null` on delete |
| `database/migrations/..._create_curso_ediciones_table.php` | Create | Editions table with FKs to `afi_courses` and `personas` |
| `database/migrations/..._create_curso_edicion_estudiante_table.php` | Create | Pivot with unique `(curso_edicion_id, persona_id)` |
| `app/Models/AfiCourse.php` | Modify | Add `ediciones()`, no fillable/cast changes needed (already complete) |
| `app/Models/CursoEdicion.php` | Create | `$fillable`, `$casts` (dates), `curso()`, `profesor()`, `estudiantes()` |
| `app/Models/CursoEdicionEstudiante.php` | Create | Pivot model with `$fillable` |
| `app/Http/Controllers/Gestor/CursoController.php` | Create | CRUD following `ModuloController` pattern; destroy guards via `ediciones()->exists()` |
| `app/Http/Controllers/Gestor/CursoEdicionController.php` | Create | Nested CRUD; profesor select filtered to `cargos_mentores` |
| `app/Http/Controllers/Gestor/CursoEdicionEstudianteController.php` | Create | `enroll` (batch insert, skip duplicates) and `unenroll` (detach) |
| `routes/web.php` | Modify | 16 new routes under gestor auth group, all `can:gestionar_cursos` |
| `resources/js/pages/Gestor/Afi/Cursos/Index.tsx` | Create | Table + search/filter, follows `Cohortes/Index` pattern |
| `resources/js/pages/Gestor/Afi/Cursos/Create.tsx` | Create | Form with bilingual fields + level dropdown |
| `resources/js/pages/Gestor/Afi/Cursos/Edit.tsx` | Create | Pre-populated form |
| `resources/js/pages/Gestor/Afi/Cursos/Show.tsx` | Create | Detail card + editions table with actions |
| `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Create.tsx` | Create | Edition form with curso context header |
| `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Edit.tsx` | Create | Pre-populated edition form |
| `resources/js/layouts/GestorLayout.tsx` | Modify | Add "Cursos" sub-item + `isAfiOpen` route check |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modify | 4 new permissions; admin gets `gestionar_cursos` (19→20) |

## Interfaces / Contracts

```php
// CursoEdicion — core entity
class CursoEdicion extends Model {
    protected $fillable = [
        'afi_course_id', 'profesor_id', 'fecha_inicio', 'fecha_fin',
        'ubicacion', 'estado', 'capacidad_maxima',
    ];
    protected $casts = ['fecha_inicio' => 'date', 'fecha_fin' => 'date', 'capacidad_maxima' => 'integer'];
    // relationships: curso(), profesor(), estudiantes()
}

// CursoEdicionEstudianteController::enroll — batch enrollment
// POST /cursos/{curso}/ediciones/{edicion}/enroll
// Body: { persona_ids: number[] }
// Returns: { enrolled: number, skipped: number, message: string }
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Feature | Route authorization (admin 200, profesor/estudiante 403) | HTTP assertions against 16 course routes |
| Feature | Curso CRUD lifecycle — create, edit, delete with/without editions | Follow `ModuloCrudTest` pattern |
| Feature | Edición CRUD — create nested, validate dates, delete guard | Follow nested resource conventions |
| Feature | Enrollment — batch enroll, duplicate skip, unenroll | Assert pivot table state |
| Unit | Seeder integrity — 30 perms, admin 20, idempotent re-run | Assert database counts |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

- **Migrations**: Run in order — alter `afi_courses` first, then create `curso_ediciones`, then pivot. No data migration needed (existing courses keep their level via `set null`).
- **Rollback**: Reverse migrations in opposite order. Remove routes + nav item. Revert seeder. No feature flag needed.

## Open Questions

None
