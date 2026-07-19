# Proposal: Módulo AFI v2 — Levels, Modules, Cohort Enhancement, Mass Enrollment

## Intent

Expand the AFI gestor module with: (1) editable AFI levels, (2) a new `modulos` table (subjects per level — distinct from `afi_courses`), (3) professor + section fields on cohortes, (4) mass student enrollment with server-side person search, (5) projects chained to modules, (6) navigation and permission updates. `afi_courses` (sporadic specializations) is untouched.

## Scope

### In Scope

| # | Sub-module | Deliverable |
|---|-----------|-------------|
| 1 | Niveles CRUD | `AfiLevelController` (7 methods), React Index/Create/Edit views, `gestor.niveles.*` routes gated by `gestionar_niveles` |
| 2 | Módulos CRUD | Migration: `create_modulos_table` (id, nombre, descripcion, afi_level_id FK, timestamps). `ModuloController`, React views (grouped by level), `gestor.modulos.*` routes gated by `gestionar_modulos` |
| 3 | Profesor + Sección | Migration: add `profesor_id` (FK personas nullable) + `seccion` (string nullable) to `cohortes`. Update `CohorteController` + views |
| 4 | Inscripción Masiva | Update `AfiStudentController::store` for array of `persona_ids`. New endpoint `GET /gestor/personas/search?q=` (min 4 chars). Redesign `Create.tsx` with multi-select + cohorte dropdown. Professor auto-assigned from cohorte |
| 5 | Proyectos → Módulo | Migration: add `modulo_id` (FK modulos nullable) to `proyectos`. Update `ProyectoController`: module required at creation. Module selector filters cohortes by level → filters enrolled students |
| 6 | Navigation | Add Niveles + Módulos to GestorLayout AFI sub-menu, permission-gated |
| 7 | Permissions | Add `gestionar_niveles`, `gestionar_modulos` (24→26). Assign both to admin role. Update seeder + tests |

### Out of Scope

- Modifying `afi_courses` (specializations)
- Public AFI pages
- Student self-service portal
- Automated notifications

## Capabilities

### New Capabilities

- `afi-level-crud`: Admin-managed CRUD for AFI levels (afi_levels rows)
- `afi-modulo-crud`: Admin-managed CRUD for modules/subjects within levels (new modulos table)
- `person-search-endpoint`: Server-side person search endpoint for enrollment multi-select

### Modified Capabilities

- `cohortes-crud`: Add `profesor_id` and `seccion` fields; professor assignment flows to enrollment
- `afi-student-enrollment`: Mass enrollment (array of persona_ids); replaces client-side person filter with server search; professor auto-assigned from cohorte
- `proyecto-evaluation`: Projects chained to module; module selector drives cohorte/student filtering
- `authorization`: 24→26 permissions; `admin` role gains `gestionar_niveles` + `gestionar_modulos`; new route-to-permission map entries
- `gestor-navigation`: AFI sub-menu gains Niveles + Módulos items

## Approach

- Follow existing Laravel 12 patterns: Controller in `app/Http/Controllers/Gestor/`, Model in `app/Models/`, migration naming convention, Inertia + React 19 views under `resources/js/pages/Gestor/Afi/`
- New `Modulo` model: `belongsTo(AfiLevel)`, `hasMany(Proyecto)`. New `AfiLevel` relationship: `hasMany(Modulo)`
- Person search: dedicated route outside `can:` middleware or gated by existing AFI permission — returns JSON array for combobox
- Mass enrollment: loop over `persona_ids` in store, skip duplicates, return count of created + skipped
- Projects: cascading selects (module → cohorte → student) using Inertia reload or API endpoints
- Permissions: `firstOrCreate` in seeder, `syncPermissions` updated for admin. Update `RolesAndPermissionsSeederTest` counts 24→26

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/Http/Controllers/Gestor/` | New + Modified | New: AfiLevelController, ModuloController. Modified: CohorteController, AfiStudentController, ProyectoController |
| `app/Models/` | New + Modified | New: Modulo. Modified: AfiLevel, Cohorte, Proyecto |
| `database/migrations/` | 3 new | create_modulos_table, add_profesor_seccion_to_cohortes, add_modulo_id_to_proyectos |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modified | 24→26 perms, admin gains 2 |
| `routes/web.php` | Modified | 2 new route groups (niveles, modulos) + 1 search endpoint |
| `resources/js/pages/Gestor/Afi/` | New + Modified | New: Niveles/, Modulos/. Modified: AfiEstudiantes/Create.tsx, Cohortes/, Proyectos/ |
| `resources/js/layouts/GestorLayout.tsx` | Modified | 2 new AfiSubItems |
| `resources/js/types/index.ts` | Modified | New TS types: ModuloModel, updated CohorteModel, ProyectoModel |
| `tests/` | New + Modified | Tests for new controllers, seeder count update, search endpoint |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Mass enrollment partial failure | Medium | Wrap in DB transaction; return per-persona_id results (created/skipped) |
| Person search performance | Low | DB index on `personas.nombres`, `personas.apellidos`; LIKE with 4-char minimum |
| Projects with NULL modulo_id | Low | Migration makes modulo_id nullable; existing projects unaffected; new projects require it |
| Permission migration: stale cached permissions | Low | Seeder calls `forgetCachedPermissions()`; test suite verifies exact count |

## Rollback Plan

- **New tables**: `php artisan migrate:rollback` reverts all 3 migrations
- **Permissions**: revert seeder to 24-perm version, re-run
- **Routes/Controllers**: deploy previous commit; no data loss on rollback (new tables unused until feature is live)
- **Existing data**: `cohortes.profesor_id` and `cohortes.seccion` are nullable — rollback removes columns, no data dependency

## Dependencies

- None (uses existing `personas`, `afi_levels`, `afi_students`, `cohortes`, `proyectos` tables)

## Success Criteria

- [ ] All 7 sub-modules deliver working CRUD with permission gating
- [ ] Mass enrollment creates multiple AfiStudent records in one request, auto-assigns cohorte professor
- [ ] Person search returns results after 4+ chars typed, under 500ms
- [ ] Projects cascade: module → cohorte → student selection works end-to-end
- [ ] `./vendor/bin/pest` passes — all new + existing tests green, seeder count updated to 26
- [ ] Navigation shows Niveles + Módulos only when user has respective permissions
