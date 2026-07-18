# Tasks: Módulo de Núcleos Familiares (Familias CRUD)

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~380–430 (authored) |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Delivery strategy | ask-always |
| Suggested split | Single PR |

Decision needed before apply: Yes
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Controller + routes + views + tests | Single PR | `./vendor/bin/pest --filter=Familia` | `php artisan route:list -v` then manual `/gestor/familias` CRUD | Remove controller, 4 views, MemberSelector, 7 routes, nav item |

## Phase 1: FamiliaController (Backend — TDD)

- [x] 1.1 RED: write `tests/Feature/FamiliaCrudTest.php` — test index returns paginated familias with `nombre`, `personas_count`
- [x] 1.2 RED: write test for `store` — creates familia with miembros `[{persona_id, rol}]`, asserts pivot rows
- [x] 1.3 RED: write test for `store` — creates familia without miembros (empty), asserts no pivot rows
- [x] 1.4 RED: write test for `show` — returns familia with eager-loaded `personas` including `pivot.rol`
- [x] 1.5 RED: write test for `update` — changes nombre and syncs nuevos miembros (add B, remove A)
- [x] 1.6 RED: write test for `update` — changes member rol from `hijo` to `tutor`
- [x] 1.7 RED: write test for `destroy` — deletes familia, detaches pivot, preserves persona records
- [x] 1.8 RED: write `tests/Unit/FamiliaValidationTest.php` — `nombre` required, `miembros.*.rol` must be in: `padre,madre,hijo,conyuge,tutor,otro`
- [x] 1.9 GREEN: create `app/Http/Controllers/Gestor/FamiliaController.php` with 7 CRUD methods following `PersonaController` pattern; use `$familia->personas()->sync($miembros)` for pivot; `redirect()->route('gestor.familias.index')->with('success', ...)` for flash
- [x] 1.10 VERIFY: `./vendor/bin/phpunit --filter=FamiliaCrudTest` — all 12 tests green (93 assertions)

## Phase 2: Routes + Authorization (Backend — TDD)

- [x] 2.1 RED: extend `tests/Feature/RouteAuthorizationTest.php` — admin gets 200 on all `gestor.familias.*` routes; profesor gets 200 on `index`/`show`, 403 on `create`/`store`/`edit`/`update`/`destroy`; estudiante gets 403 on all
- [x] 2.2 GREEN: add `use App\Http\Controllers\Gestor\FamiliaController;` import and 7 routes in `routes/web.php` inside the `auth` group, each with `can:` middleware matching Personas pattern (`ver_familias` → index/show, `crear_familias` → create/store, `editar_familias` → edit/update, `eliminar_familias` → destroy)
- [x] 2.3 GREEN: add `{ name: 'Familias', href: route('gestor.familias.index'), active: route().current('gestor.familias.*'), icon: Users }` nav item in `GestorLayout.tsx` between Personas and Roles
- [x] 2.4 VERIFY: `./vendor/bin/phpunit --filter=RouteAuthorization` — 38 tests pass (13 new + 25 original); `php artisan route:list` confirms 7 named routes

## Phase 3: React Views (Frontend)

- [x] 3.1 Create `resources/js/pages/Gestor/Familias/Index.tsx` — table with `nombre`, `personas_count` badge, search bar (`GET` with `search` query), pagination (10/page), permission-gated actions (create/edit/delete buttons), empty-state message. Follow `GestorLayout` + Tailwind 4 patterns from `Personas/Index.tsx`.
- [x] 3.2 Create `resources/js/pages/Gestor/Familias/Create.tsx` — `useForm` + `post`, `nombre` input, `MemberSelector` for miembros
- [x] 3.3 Create `resources/js/pages/Gestor/Familias/Edit.tsx` — `useForm` + `put`, pre-filled `nombre` from `familia` prop, `MemberSelector` pre-loaded with current `familia.personas`
- [x] 3.4 Create `resources/js/pages/Gestor/Familias/Show.tsx` — family `nombre` heading, member table with `nombre completo` + `rol` badge (color-coded: padre=blue, madre=pink, hijo=green, conyuge=purple, tutor=amber, otro=slate), `direccion`/`telefono`/`notas` placeholder sections
- [x] 3.5 Create `resources/js/pages/Gestor/Familias/Partials/MemberSelector.tsx` — searchable persona list (client-side filter on `nombres`/`apellidos`), `rol` dropdown per member, add/remove buttons. Props: `availablePersonas`, `selectedMembers[]`, `onAdd(id, rol)`, `onRemove(id)`.
- [x] 3.6 VERIFY: `npm run build` succeeds; inspect views for `InertiaLink`/`useForm`/`route()` usage matching existing pattern

## Phase 4: Integration + Verify

- [x] 4.1 Run full test suite: `./vendor/bin/phpunit` — all 50 of my new tests pass (FamiliaCrud 12 + RouteAuthorization 38 with 13 new). 22 pre-existing failures in Auth/Settings/Dashboard (untouched) are unrelated to this change.
- [x] 4.2 Run build: `npm run build` — clean output, all 4 new views + MemberSelector built
- [x] 4.3 Route audit: 7 `gestor.familias.*` routes registered with `can:` middleware
