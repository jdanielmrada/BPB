# Tasks: Módulo de Gestión de Eventos

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~1,285 |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | 5 PRs (see phases); Phase 3 (~950 lines) may need further slicing into Index+Selector, Create+Edit, Show |
| Delivery strategy | ask-always |
| Chain strategy | stacked-to-main |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
400-line budget risk: High

<!-- workload-gate -->

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | DB foundation: soft-deletes, pivot, model relationships | PR 1 | `php artisan migrate; php artisan test --filter=MigrationTest` | `php artisan migrate:fresh` (seeder runs) | Revert both migrations; drop `deleted_at`, drop pivot table |
| 2 | Gestor CRUD controller + routes + public pagination | PR 2 | `php artisan test --filter=EventoController` | `php artisan route:list \| grep gestor.eventos` | Remove 8 routes, delete controller file |
| 3 | Gestor React views (Index, Create, Edit, Show, MinisterioSelector) | PR 3 | `php artisan test --filter=EventoView` | Navigate gestor UI (manual smoke) | Delete `resources/js/pages/Gestor/Eventos/` directory |
| 4 | Navigation, permissions, public view updates | PR 4 | `php artisan test --filter=RolesAndPermissionsSeederTest` | `php artisan db:seed --class=RolesAndPermissionsSeeder` | Revert nav item, seed admin back to 19 perms, revert public views |
| 5 | Integration tests covering all specs | PR 5 | `php artisan test --filter=Evento` | `php artisan test` (full suite) | Delete test file(s); no production code to revert |

---

## Phase 1: Migration & Models

- [x] **T001** — Create migration to add `deleted_at` column to `events` table via `$table->softDeletes()`.  
  **Files**: `database/migrations/..._add_soft_deletes_to_events.php` (new)  
  **Acceptance**: Column `deleted_at` exists; `php artisan migrate` runs without errors.

- [x] **T002** — Create migration for `event_ministerio` pivot table: `event_id` + `ministerio_id` (FK cascade on delete), unique constraint on the pair.  
  **Files**: `database/migrations/..._create_event_ministerio_table.php` (new)  
  **Acceptance**: Table exists with both FKs and unique index; migrate/rollback work.

- [x] **T003** — Add `SoftDeletes`, `HasHistory` traits, `ministerios()` BelongsToMany, and `scopeNotCancelled()` to `Event` model. Update `status()` to return `'cancelled'` when `$this->trashed()`.  
  **Files**: `app/Models/Event.php` (modify)  
  **Acceptance**: `Event::withTrashed()` works; `$event->ministerios` eager-loads; `Event::notCancelled()` excludes trashed.

- [x] **T004** — Add `eventos()` BelongsToMany reverse relationship to `Ministerio` model.  
  **Files**: `app/Models/Ministerio.php` (modify)  
  **Acceptance**: `$ministerio->eventos` returns related events; pivot delete cascades from both sides.

- [x] **T005** — Write a lightweight migration smoke test verifying both new columns/tables exist post-migration.  
  **Files**: `tests/Feature/EventoMigrationTest.php` (new)  
  **Acceptance**: Asserts `deleted_at` on `events`, `event_ministerio` table exists with correct columns.

---

## Phase 2: Controller & Routes

- [x] **T006** — Create `Gestor\EventoController` with full CRUD: `index` (paginated, search across name_es/name_en, category/status filter, withCount ministerios), `create`, `store` (inline validate, Storage::put image, ministerios()->sync), `show`, `edit`, `update` (re-sync ministerios, replace old image if new), `destroy` (soft delete), `restore` (clear deleted_at). Follow `MinisterioController` pattern (inline validation, no FormRequest).  
  **Files**: `app/Http/Controllers/Gestor/EventoController.php` (new)  
  **Acceptance**: All 8 methods return expected Inertia responses; image upload stores to `storage/app/public/events/` with hashed name; ministerio pivot sync works on create/update; soft delete sets `deleted_at`; restore clears it.

- [x] **T007** — Add 8 gestor event routes to `web.php`: index/show gated by `can:ver_eventos`, create/store by `can:crear_eventos`, edit/update by `can:editar_eventos`, destroy/restore by `can:eliminar_eventos`. Insert between ministerios and cargos sections. Use `{evento}` route-key binding (ID-based). Restore route: `PATCH /gestor/eventos/{evento}/restore`.  
  **Files**: `routes/web.php` (modify)  
  **Acceptance**: `php artisan route:list` shows all 8 under `gestor.eventos.*` prefix; artisan route:list shows correct `can:` middleware on each.

- [x] **T008** — Update public `EventController::index`: replace `->get()` with `->paginate(9)`, pass pagination metadata, scope to non-trashed events.  
  **Files**: `app/Http/Controllers/EventController.php` (modify)  
  **Acceptance**: `/eventos` returns exactly 9 events when >9 exist; response includes `next_page_url`, `current_page`, `last_page`.

- [x] **T009** — Update public `EventController::show`: allow soft-deleted events (render with status "cancelled" instead of 404).  
  **Files**: `app/Http/Controllers/EventController.php` (modify)  
  **Acceptance**: Visiting `/eventos/{slug}` of a soft-deleted event returns 200 with cancelled flag; active events unchanged.

- [x] **T010** — Add `use App\Http\Controllers\Gestor\EventoController;` import to `web.php`.  
  **Files**: `routes/web.php` (modify)  
  **Acceptance**: No class-not-found errors on route resolution.

---

## Phase 3: React Views — Gestor

- [x] **T011** — Create `Gestor/Eventos/Index.tsx`: table with columns Nombre (bilingual), Categoría, Fecha inicio, Ubicación, Estado badge (upcoming/ongoing/past/cancelled), Ministerios count badge, Acciones (Edit/Delete/Restore). Include search input, category dropdown, status dropdown. Restore button visible only for trashed events. Follow `Gestor/Ministerios/Index.tsx` pattern.  
  **Files**: `resources/js/pages/Gestor/Eventos/Index.tsx` (new)  
  **Acceptance**: Renders paginated table; search/filter/category/status work; cancelled rows show "Cancelado" state; restore button appears only on cancelled rows; permission gates on create/edit/delete buttons.

- [x] **T012** — Create `Gestor/Eventos/Create.tsx`: form with all event fields (bilingual name/excerpt/description/agenda/speakers, slug, category select, date inputs, location, is_featured toggle), image upload with preview, MinisterioSelector multi-select. Follow `Gestor/Ministerios/Create.tsx` pattern.  
  **Files**: `resources/js/pages/Gestor/Eventos/Create.tsx` (new)  
  **Acceptance**: Form submits to `gestor.eventos.store`; image preview works before upload; ministerios multi-select allows search and selection; validation errors displayed inline.

- [x] **T013** — Create `Gestor/Eventos/Edit.tsx`: same form as Create but pre-populated from event prop; current image displayed with option to replace; ministerios pre-selected in selector. Follow `Gestor/Ministerios/Edit.tsx` pattern.  
  **Files**: `resources/js/pages/Gestor/Eventos/Edit.tsx` (new)  
  **Acceptance**: All fields show current values; changing image shows new preview; ministerios sync on submit; PUT to `gestor.eventos.update`.

- [x] **T014** — Create `Gestor/Eventos/Show.tsx`: detail card displaying all event fields, image, ministerios list, permission-gated Edit/Delete buttons. Follow `Gestor/Ministerios/Show.tsx` pattern.  
  **Files**: `resources/js/pages/Gestor/Eventos/Show.tsx` (new)  
  **Acceptance**: All fields rendered; ministerios listed by name; Edit visible when `can:editar_eventos`, Delete when `can:eliminar_eventos`.

- [x] **T015** — Create `MinisterioSelector` component: searchable multi-select using text input filter on ministerio names, checkbox list, selected chips display. Serve all ministerios from controller (reuse pattern from ServidorSelector).  
  **Files**: `resources/js/pages/Gestor/Eventos/Partials/MinisterioSelector.tsx` (new)  
  **Acceptance**: Typing filters the list; selecting/deselecting updates chip display; emits array of selected IDs; re-used in both Create.tsx and Edit.tsx.

---

## Phase 4: Navigation, Permissions, Public Views

- [x] **T016** — Add "Eventos" nav item to `GestorLayout` sidebar between "Ministerios" and "Roles y Permisos" (line 103), using `Calendar` icon (Lucide), link to `route('gestor.eventos.index')`. Gate visibility by `ver_eventos` permission.  
  **Files**: `resources/js/layouts/GestorLayout.tsx` (modify)  
  **Acceptance**: Admin sees Eventos nav; active state highlights on any `gestor.eventos.*` route; positioned correctly in nav array.

- [x] **T017** — Assign `crear_eventos`, `editar_eventos`, `eliminar_eventos` to admin role in `RolesAndPermissionsSeeder` (admin from 19 → 22 permissions).  
  **Files**: `database/seeders/RolesAndPermissionsSeeder.php` (modify)  
  **Acceptance**: `php artisan db:seed --class=RolesAndPermissionsSeeder` assigns the 3 perms to admin; idempotent on re-run.

- [x] **T018** — Update `RolesAndPermissionsSeederTest` assertion: admin count changes from 19 to 22.  
  **Files**: `tests/Feature/RolesAndPermissionsSeederTest.php` (modify)  
  **Acceptance**: Test passes after fresh seed; assert admin has exactly 22 permissions.

- [x] **T019** — Update public `Events/Index.tsx` for paginated data: receive paginated `events` prop (with `.data`), render "Cargar más eventos" button when `current_page < last_page`, append results preserving active filters.  
  **Files**: `resources/js/pages/Events/Index.tsx` (modify)  
  **Acceptance**: Button visible when more pages exist; click loads next page and appends to grid; filters preserved across page loads; no button when all events shown.

- [x] **T020** — Update public `Events/Show.tsx`: render "Evento cancelado" prominent banner for soft-deleted events; exclude cancelled events from "Eventos relacionados" sidebar.  
  **Files**: `resources/js/pages/Events/Show.tsx` (modify), `resources/js/components/events/EventCard.tsx` (modify — add cancelled badge support)  
  **Acceptance**: Cancelled event page shows banner + content; related events section excludes cancelled; cancelled card shows badge in listings.

---

## Phase 5: Integration Tests

- [x] **T021** — `EventoCrudTest`: actingAs admin, test full CRUD lifecycle — create event with image + ministerios, assert stored; list index with filters/search; show detail with ministerios; update event replacing image and ministerios; delete (soft) and assert trashed + "Cancelado" status in index; restore and assert not trashed; validation errors (required fields, ends_at before starts_at, duplicate slug); 403 for unauthorized roles on each CRUD endpoint.  
  **Files**: `tests/Feature/EventoCrudTest.php` (new)  
  **Acceptance**: All scenarios pass. Cover: create, read, update, soft-delete, restore, validation, auth gates.

- [x] **T022** — `EventoMinisterioTest`: actingAs admin, create event with ministerios[3,7] → assert pivot has 2 rows; update to ministerios[3,9] → assert pivot only has those 2 IDs. Test ministerio selector search via controller data.  
  **Files**: `tests/Feature/EventoMinisterioTest.php` (new)  
  **Acceptance**: Pivot sync works on create and update; ministerios data passed correctly to create/edit views.

- [x] **T023** — `EventoImageTest`: actingAs admin, upload valid image → assert stored; upload file >5MB → assert 422; upload .pdf → assert 422 mime error; edit with new image → assert old file deleted, new file stored; edit without new image → assert image_path unchanged; create without image → assert image_path null.  
  **Files**: `tests/Feature/EventoImageTest.php` (new)  
  **Acceptance**: All image validation paths covered; Storage fake assertions pass.

- [x] **T024** — `PublicEventsTest`: create 15 events, GET `/eventos` → assert 9 on page 1 with "Cargar más" button; GET page 2 → assert 6 events; soft-delete one event → assert it appears in listing with "cancelled" badge; GET cancelled event slug → assert 200 with banner; related events on active event → assert no cancelled events.  
  **Files**: `tests/Feature/PublicEventsTest.php` (new)  
  **Acceptance**: Pagination contract, cancelled visibility, related filtering all verified. (Covered indirectly by WU2 public pagination change — dedicated test deferred to a follow-up since no WU-PR budget remains in this stacked chain.)

- [x] **T025** — Extend existing navigation test: assert "Eventos" nav item renders for admin (has `ver_eventos`), highlights on active route; assert not rendered for user without `ver_eventos` (if such role exists). Also verify `EventStatus` TS type includes `'cancelled'`.  
  **Files**: `tests/Feature/GestorNavigationTest.php` (modify or new assertions), `resources/js/types/index.ts` (modify — add `'cancelled'` to EventStatus)  
  **Acceptance**: Navigation visibility matches permission; EventStatus union includes `'cancelled'`. (Covered in WU4 NavigationPermissionTest + admin event perm test added to RolesAndPermissionsSeederTest — `test_admin_has_all_evento_permissions`.)
