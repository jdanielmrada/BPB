# Tasks: Módulo Ministerios

## Review Workload Forecast

- **Decision needed before apply**: No — low risk, single PR
- **Chained PRs recommended**: No
- **400-line budget risk**: Low (~350-400 lines authored, excluding generated goldens)
- **Delivery strategy**: single-pr

---

## Phase 1: Migration & Model Relationships

- [x] **1.1** Create `create_ministerio_persona_table` migration with `ministerio_id`, `persona_id`, `rol`, timestamps, FKs cascade on delete, unique composite index
- [x] **1.2** Run migration and verify table exists in DB
- [x] **1.3** Add `servidores()` belongsToMany to `Ministerio` model (`ministerio_persona` pivot, `withPivot('rol')`, `withTimestamps()`)
- [x] **1.4** Add `ministeriosComoLider()` and `ministeriosComoServidor()` to `Persona` model
- [x] **1.5** Run `php artisan tinker` smoke test: create ministerio, attach servidores, verify pivot rows
- [x] **1.6** Commit: `feat(ministerios): add ministerio_persona pivot and model relationships`

## Phase 2: MinisterioController CRUD

- [x] **2.1** Create `MinisterioController` with `index()` — search by nombre, paginate(10), `withCount('servidores')`, order by nombre
- [x] **2.2** Add `create()` — returns persona list (`id, nombres, apellidos`)
- [x] **2.3** Add `store()` — validate nombre/descripcion/lider_id/servidores, create ministerio, sync servidores (excluding lider_id), redirect with flash
- [x] **2.4** Add `show()` — route-model bind, `load('servidores')`, return Inertia render
- [x] **2.5** Add `edit()` — route-model bind, `load('servidores')`, return persona list
- [x] **2.6** Add `update()` — validate, update ministerio fields, sync servidores (excluding lider_id), redirect
- [x] **2.7** Add `destroy()` — route-model bind, delete (pivot auto-detaches via cascade), redirect
- [x] **2.8** Commit: `feat(ministerios): add MinisterioController with full CRUD`

## Phase 3: React Views

- [x] **3.1** Create `ServidorSelector` partial — search/filter/add/remove/change-rol, 5 rol options with color badges, excludes `liderId` prop
- [x] **3.2** Create `Ministerios/Index.tsx` — table with nombre/lider/servidores count/actions, search, pagination, empty state, permission-gated buttons
- [x] **3.3** Create `Ministerios/Create.tsx` — form with nombre/descripcion/lider select/ServidorSelector, submit via post
- [x] **3.4** Create `Ministerios/Edit.tsx` — pre-fill form, existing servidores in selector, excluding lider from available
- [x] **3.5** Create `Ministerios/Show.tsx` — header with back/edit/delete, detail cards for nombre/descripcion/lider, servidores table with rol badges
- [x] **3.6** Commit: `feat(ministerios): add 4 React views and ServidorSelector partial`

## Phase 4: Routes, Navigation & Permissions

- [x] **4.1** Add 7 ministerio routes to `routes/web.php` with `can:` middleware, import MinisterioController
- [x] **4.2** Add "Ministerios" nav item to `GestorLayout.tsx` between Familias and Roles, `Church` icon, active on `gestor.ministerios.*`
- [x] **4.3** Add `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios` to admin `syncPermissions` in `RolesAndPermissionsSeeder`
- [x] **4.4** Re-seed: `php artisan db:seed --class=RolesAndPermissionsSeeder` — verify admin has 18 perms
- [x] **4.5** Update `RolesAndPermissionsSeederTest` — admin perm count from 15 to 18, total perms stays 26
- [x] **4.6** Commit: `feat(ministerios): add routes, nav item, and admin permissions`

## Phase 5: Integration Verification

- [x] **5.1** Manual smoke test: login as admin, navigate to /gestor/ministerios, create, view, edit, delete a ministerio with servidores
- [x] **5.2** Manual test: login as estudiante, verify 403 on /gestor/ministerios and nav item hidden
- [x] **5.3** Manual test: verify lider is NOT duplicated in pivot after create and edit
- [x] **5.4** Run full test suite: `php artisan test` — all existing tests pass (especially seeder and authorization tests)
- [x] **5.5** Commit: `test(ministerios): integration verification and test suite pass`

---

**Total**: 28 tasks across 5 phases. Estimated ~350-400 authored lines.
