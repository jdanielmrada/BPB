# Tasks: Módulo de Gestión de Cursos AFI

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 1,800–2,200 (6 views ~1230, 3 controllers ~350, tests ~400, rest ~200) |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1: Migrations+Models (~120 lines) → PR 2: Controllers+Routes (~400) → PR 3: Cursos Views (~870) → PR 4: Ediciones Views+Nav+Seeder (~430) → PR 5: Tests (~400) |
| Delivery strategy | ask-always |
| Decision needed before apply | Yes |

<!-- workload-gate -->
Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Migrations + Models | PR 1 | `php artisan migrate:fresh && php artisan db:seed --class=RolesAndPermissionsSeeder` | N/A (schema-only) | `php artisan migrate:rollback --step=3`; revert `app/Models/AfiCourse.php` |
| 2 | Controllers + Routes | PR 2 | `php artisan route:list \| grep gestor.cursos` | `php artisan serve` → manual hit `/gestor/cursos` | Revert route block + 3 controller files |
| 3 | Cursos Views (Index, Create, Edit, Show) | PR 3 | `npm run build` (no TypeScript errors) | `npm run dev` → browse `/gestor/cursos` | Remove `resources/js/pages/Gestor/Afi/Cursos/` directory |
| 4 | Ediciones Views + Nav + Seeder + Test update | PR 4 | `php artisan test --filter=RolesAndPermissionsSeederTest && npm run build` | Navigate AFI sub-menu + create edition from Show page | Revert edits to `GestorLayout.tsx`, `RolesAndPermissionsSeeder.php`, `RolesAndPermissionsSeederTest.php`; remove `Ediciones/` dir |
| 5 | Integration Tests | PR 5 | `php artisan test --filter=Curso` | N/A (test-only) | Revert `tests/Feature/Curso*.php` files |

---

## Phase 1: Migrations & Models (PR 1)

- [ ] 1.1 Create migration `{timestamp}_alter_afi_courses_nullable_level.php` — make `afi_level_id` `->nullable()->change()`, replace FK `onDelete('cascade')` with `onDelete('set null')`. Files: `database/migrations/..._alter_afi_courses_nullable_level.php`. Acceptance: `php artisan migrate` succeeds, `afi_level_id` column accepts NULL.
- [ ] 1.2 Create migration `{timestamp}_create_curso_ediciones_table.php` — columns: `afi_course_id` (FK→afi_courses, cascade), `profesor_id` (FK→personas, restrict), `fecha_inicio` (date), `fecha_fin` (date nullable), `ubicacion` (string nullable), `estado` (string, default `'activo'`), `capacidad_maxima` (integer nullable), timestamps. Files: `database/migrations/..._create_curso_ediciones_table.php`. Acceptance: table exists with correct schema.
- [ ] 1.3 Create migration `{timestamp}_create_curso_edicion_estudiante_table.php` — columns: `persona_id` (FK→personas, cascade), `curso_edicion_id` (FK→curso_ediciones, cascade), unique constraint on `(curso_edicion_id, persona_id)`, timestamps. Files: `database/migrations/..._create_curso_edicion_estudiante_table.php`. Acceptance: pivot table exists, unique constraint enforced.
- [ ] 1.4 Create model `app/Models/CursoEdicion.php` — `$fillable` (all columns), `$casts` (fecha_inicio→date, fecha_fin→date, capacidad_maxima→integer), `curso()` BelongsTo, `profesor()` BelongsTo(Persona), `estudiantes()` BelongsToMany(Persona) via pivot. Files: `app/Models/CursoEdicion.php`. Acceptance: model loads relationships correctly.
- [ ] 1.5 Create pivot model `app/Models/CursoEdicionEstudiante.php` — `$fillable: [persona_id, curso_edicion_id]`, `persona()` BelongsTo, `edicion()` BelongsTo. Files: `app/Models/CursoEdicionEstudiante.php`. Acceptance: model instantiates and saves to pivot.
- [ ] 1.6 Modify `app/Models/AfiCourse.php` — add `ediciones(): HasMany` returning `$this->hasMany(CursoEdicion::class)`. No changes to existing relationships or fillable. Files: `app/Models/AfiCourse.php`. Acceptance: `$course->ediciones` returns collection.

## Phase 2: Controllers & Routes (PR 2)

- [ ] 2.1 Create `app/Http/Controllers/Gestor/CursoController.php` — follow `ModuloController` pattern. `index()`: paginated, searchable by `name_es`/`name_en`, filterable by `afi_level_id`, with `ediciones_count`. `create()`: pass levels. `store()`: validate `name_es` (required|string|max:255), `name_en` (required|string|max:255), `summary_es` (nullable), `summary_en` (nullable), `order` (nullable|integer), `duration_hours` (nullable|integer), `afi_level_id` (nullable|exists:afi_levels,id). `show()`: eager-load `ediciones.profesor`, `level`. `edit()`: pass curso + levels. `update()`: same validation as store. `destroy()`: guard `ediciones()->exists()` with error `'No se puede eliminar el curso porque tiene ediciones asociadas.'`. Files: `app/Http/Controllers/Gestor/CursoController.php`. Acceptance: CRUD lifecycle passes manual smoke test.
- [ ] 2.2 Create `app/Http/Controllers/Gestor/CursoEdicionController.php` — nested CRUD under curso. `store()`: validate `fecha_inicio` (required|date), `fecha_fin` (nullable|date|after_or_equal:fecha_inicio), `profesor_id` (required|exists:personas,id), `ubicacion` (nullable|string), `capacidad_maxima` (nullable|integer), `estado` (nullable|string). `edit()`: return edition + personas filtered to `cargos_mentores` (Pastor/Líder). `update()`: same validation as store. `destroy()`: guard `estudiantes()->exists()` with error. Files: `app/Http/Controllers/Gestor/CursoEdicionController.php`. Acceptance: nested edition CRUD works from course context.
- [ ] 2.3 Create `app/Http/Controllers/Gestor/CursoEdicionEstudianteController.php` — `enroll()`: batch-insert `persona_ids[]`, skip duplicates via `firstOrCreate`, return `{ enrolled, skipped, message }`. `unenroll()`: detach single persona. Files: `app/Http/Controllers/Gestor/CursoEdicionEstudianteController.php`. Acceptance: batch enroll skips duplicates; unenroll removes pivot.
- [ ] 2.4 Add 16 routes to `routes/web.php` under AFI section (after módulos block), all `->middleware('can:gestionar_cursos')`:
  - `get('/cursos', [CursoController, 'index'])` → `cursos.index`
  - `get('/cursos/create', ...)` → `cursos.create`
  - `post('/cursos', ...)` → `cursos.store`
  - `get('/cursos/{curso}', ...)` → `cursos.show`
  - `get('/cursos/{curso}/edit', ...)` → `cursos.edit`
  - `put('/cursos/{curso}', ...)` → `cursos.update`
  - `delete('/cursos/{curso}', ...)` → `cursos.destroy`
  - `get('/cursos/{curso}/ediciones/create', [CursoEdicionController, 'create'])` → `cursos.ediciones.create`
  - `post('/cursos/{curso}/ediciones', ...)` → `cursos.ediciones.store`  
  - `get('/cursos/{curso}/ediciones/{edicion}/edit', ...)` → `cursos.ediciones.edit`
  - `put('/cursos/{curso}/ediciones/{edicion}', ...)` → `cursos.ediciones.update`
  - `delete('/cursos/{curso}/ediciones/{edicion}', ...)` → `cursos.ediciones.destroy`
  - `post('/cursos/{curso}/ediciones/{edicion}/inscribir', [CursoEdicionEstudianteController, 'enroll'])` → `cursos.ediciones.inscribir`
  - `delete('/cursos/{curso}/ediciones/{edicion}/desinscribir/{persona}', [CursoEdicionEstudianteController, 'unenroll'])` → `cursos.ediciones.desinscribir`
  Files: `routes/web.php`. Acceptance: `php artisan route:list | grep gestor.cursos` shows 16 routes.
- [ ] 2.5 Add controller imports to `routes/web.php`:
  - `use App\Http\Controllers\Gestor\CursoController;`
  - `use App\Http\Controllers\Gestor\CursoEdicionController;`
  - `use App\Http\Controllers\Gestor\CursoEdicionEstudianteController;`

## Phase 3: React Views — Cursos (PR 3)

- [ ] 3.1 Create `resources/js/pages/Gestor/Afi/Cursos/Index.tsx` — follow `Cohortes/Index.tsx` pattern. Table: name_es, level (or '—'), duration_hours, edition count. Search by name_es/name_en, filter by level. Pagination. Gated by `gestionar_cursos` perm. Icon: `BookOpen`. Files: `resources/js/pages/Gestor/Afi/Cursos/Index.tsx`. Acceptance: renders paginated course list with search/filter.
- [ ] 3.2 Create `resources/js/pages/Gestor/Afi/Cursos/Create.tsx` — follow `Cohortes/Create.tsx` pattern. Fields: name_es (required), name_en (required), summary_es (textarea), summary_en (textarea), order (number), duration_hours (number), afi_level_id (select, with empty option for null). Files: `resources/js/pages/Gestor/Afi/Cursos/Create.tsx`. Acceptance: form submits and redirects to index on success.
- [ ] 3.3 Create `resources/js/pages/Gestor/Afi/Cursos/Edit.tsx` — follow `Cohortes/Edit.tsx` pattern. Pre-populated form with same fields as Create. Files: `resources/js/pages/Gestor/Afi/Cursos/Edit.tsx`. Acceptance: form pre-populates and updates on submit.
- [ ] 3.4 Create `resources/js/pages/Gestor/Afi/Cursos/Show.tsx` — follow `Cohortes/Show.tsx` pattern. Detail cards: level, duration, order. Editions table: fecha_inicio, fecha_fin, profesor name, estado badge, estudiantes_count. Edit/delete actions per edition. Link to create edition. Gated by `gestionar_cursos`. Files: `resources/js/pages/Gestor/Afi/Cursos/Show.tsx`. Acceptance: shows course details + editions table with actions.

## Phase 4: Ediciones Views + Navigation + Permissions (PR 4)

- [x] 4.1 Create `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Create.tsx` — follow `Cohortes/Create.tsx` pattern. Course name in breadcrumb header. Fields: fecha_inicio (date, required), fecha_fin (date, optional), profesor_id (select, filtered `cargos_mentores`), ubicacion (text), capacidad_maxima (number), estado (select: activo/pendiente/finalizado). Files: `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Create.tsx`. Acceptance: creates edition nested under course.
- [x] 4.2 Create `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Edit.tsx` — same form as Create pre-populated. Files: `resources/js/pages/Gestor/Afi/Cursos/Ediciones/Edit.tsx`. Acceptance: pre-populates and updates.
- [x] 4.3 Update `resources/js/layouts/GestorLayout.tsx` — add sub-item `{ name: 'Cursos', href: route('gestor.cursos.index'), active: route().current('gestor.cursos.*'), icon: BookOpen, permission: 'gestionar_cursos' }` between Módulos entry and end of `afiSubItems[]`. Add `route().current('gestor.cursos.*')` to `isAfiOpen` initial state. Files: `resources/js/layouts/GestorLayout.tsx`. Acceptance: Cursos appears in AFI sub-menu for admin, not for profesor/estudiante; active state highlights correctly.
- [x] 4.4 Update `database/seeders/RolesAndPermissionsSeeder.php` — add `'gestionar_cursos'` to `$permissions` array after `'gestionar_modulos'`. Add `'curso_evento_crear', 'curso_evento_editar', 'curso_evento_eliminar'` to `$permissions` array. Add `'gestionar_cursos'` to `$admin->syncPermissions()`. Update comment: 26→30. Files: `database/seeders/RolesAndPermissionsSeeder.php`. Acceptance: seeding creates 30 permissions, admin has 20 (was 19).
- [x] 4.5 Update `tests/Feature/RolesAndPermissionsSeederTest.php` — update all `assertSame(26, ...)` to `assertSame(30, ...)`. Add test `test_seeder_includes_gestionar_cursos`. Update `test_admin_role` to assert `hasPermissionTo('gestionar_cursos')`. Update `test_seeder_assigns_permissions_to_admin_per_spec` expected array (add `gestionar_cursos`). Update `test_seeder_is_idempotent` counts: 26→30 perms, admin 18→20. Files: `tests/Feature/RolesAndPermissionsSeederTest.php`. Acceptance: `php artisan test --filter=RolesAndPermissionsSeederTest` passes.

## Phase 5: Integration Tests (PR 5)

- [x] 5.1 Create `tests/Feature/CursoCrudTest.php` — follow existing `ModuloCrudTest` pattern. Test: admin can list/create/edit/delete courses. Test: `afi_level_id` nullable on create. Test: search + filter. Test: delete blocked with editions. Test: profesor receives 403, estudiante receives 403. Files: `tests/Feature/CursoCrudTest.php`. Acceptance: `php artisan test --filter=CursoCrudTest` passes (18 tests, 105 assertions).
- [x] 5.2 Create `tests/Feature/CursoEdicionTest.php` — test nested CRUD. Test: create edition with all fields. Test: `fecha_fin < fecha_inicio` rejected. Test: `fecha_fin = null` accepted. Test: delete blocked with enrolled students. Test: unauthorized 403. Files: `tests/Feature/CursoEdicionTest.php`. Acceptance: `php artisan test --filter=CursoEdicionTest` passes (16 tests, 88 assertions).
- [x] 5.3 Create `tests/Feature/CursoEnrollmentTest.php` — test: enroll persona. Test: duplicate enrollment skipped. Test: unenroll removes pivot. Test: enrolled list shows names. Test: empty enrolled list message. Test: unauthorized 403. Files: `tests/Feature/CursoEnrollmentTest.php`. Acceptance: `php artisan test --filter=CursoEnrollmentTest` passes (11 tests, 69 assertions).
- [x] 5.4 Add Cursos nav tests to existing `tests/Feature/NavigationPermissionTest.php` — test: admin sees Cursos index, profesor does NOT, estudiante does NOT, superadmin bypasses. Test: admin has `gestionar_cursos`, profesor/estudiante do not. Files: `tests/Feature/NavigationPermissionTest.php`. Acceptance: navigation assertions pass.
- [x] 5.5 Authorization coverage is integrated into the 3 CRUD test files above — every CRUD route has 403 tests for `profesor` (no `gestionar_cursos`). Superadmin bypass is tested in `CursoEdicionTest::test_superadmin_can_access_all_edicion_routes`. Files: distributed across `tests/Feature/Curso*Test.php`. Acceptance: `php artisan test` shows 270 passed.
