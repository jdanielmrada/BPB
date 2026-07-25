## Chain Context

This is **PR 1 of 3** in the `discipulado-interactivo` stacked chain. The full change lives in three independent PRs, each reviewable in <60 min and well under 400 lines of changed code (excluding tests):

```
main <- PR1 (this) <- PR2 (StatDetailModal + clickable cards) <- PR3 (AssignTutorModal + inline/batch assign)
```

- [x] **PR 1 (this)**: Backend foundation - `detalle`/`assign`/`batchAssign` endpoints + `pastores` dashboard prop. ~190 lines of code + 731 lines of tests. Follows `PersonaController@update` L160-169 historial pattern.
- [ ] **PR 2 (follow-up)**: `StatDetailModal.tsx` + clickable stat cards on the Dashboard. ~160 lines. Depends on the `detalle` endpoint from this PR.
- [ ] **PR 3 (follow-up)**: `AssignTutorModal.tsx` + inline `<select>` per sin-tutor row + `Asignar Tutor` button. ~245 lines. Depends on the `assign`/`batchAssign` endpoints and `pastores` prop from this PR.

## What this PR delivers

### Endpoints
- `GET /gestor/discipulado/detalle/{type}` - paginated (15/page) JSON drilldown for one of: `total`, `con-tutor`, `sin-tutor`, `tutores-activos`. Each row ships persona identity, cargo, current pastor (nullable), and the latest assignment date from `tutoriado_historial`. `tutores-activos` also includes `discipulos_count`. Route constrained via `where()` so unknown slugs 404 at the matcher.
- `POST /gestor/discipulado/assign` - single `persona_id` -> `tutor_id`. Validates both, wraps in `DB::transaction`, writes a `tutoriado_historial` row only when `pastor_id` actually changes (matches the `PersonaController@update` pattern). Returns `{success: true}`.
- `POST /gestor/discipulado/batch-assign` - `persona_ids[]` -> single `tutor_id` + optional `motivo`. Server-side 422 when any selected persona already has a tutor and `motivo` is blank (race-condition guard; the client also blocks this). All writes in one transaction. Returns `{success: true, assigned: N, skipped: 0}`.

### Dashboard augmentation
The existing `dashboard()` now ships a `pastores` prop alongside the existing `stats`/`topTutores`/`sinTutorList`: personas whose `cargo` is in the `cargos_mentores` whitelist, ordered by `nombres`. The old frontend ignores the new prop harmlessly.

### Authorization
All three new routes are gated by `can:gestionar_discipulado` (same permission as the existing `discipulado.dashboard`). Admin has it; profesor/estudiante don't - tests verify the 403.

## Files changed

| File | Change |
|------|--------|
| `app/Http/Controllers/Gestor/DiscipuladoController.php` | +171 lines: `detalle()`, `assign()`, `batchAssign()`, dashboard augmentation |
| `routes/web.php` | +14 lines: 3 new routes in the existing `can:gestionar_discipulado` group |
| `tests/Feature/DiscipuladoDetalleTest.php` | +310 lines: 11 tests (auth, all 4 types, response shape, pagination, 404) |
| `tests/Feature/DiscipuladoAssignTest.php` | +421 lines: 19 tests (auth, single + batch, motivo rules, transaction integrity) |

## Verification

```
php artisan test --filter=Discipulado
```

Result: **46 passed (153 assertions)** - includes 30 new tests plus the 12 pre-existing `MigracionDiscipuladoTest` + 4 `RolesAndPermissionsSeederTest`.

Full suite: **359 passed (1519 assertions)** - no regressions.

## Work units (commit history)

1. `feat(discipulado): add detalle/{type} endpoint with paginated persona lists` (73 LoC)
2. `feat(discipulado): add assign and batch-assign endpoints with historial recording` (102 LoC)
3. `feat(discipulado): augment dashboard with pastores list` (10 LoC)
4. `test(discipulado): add feature tests for detalle, assign, and batch-assign endpoints` (731 LoC)

Each commit is independently reviewable; the `DiscipuladoController` changes alone compile against the test file (the tests pass even before commit 3 lands, since the `pastores` prop is added to a route the tests don't hit). The chain strategy is `stacked PRs to main` per the SDD forecast (630-line budget -> High risk -> Chained PRs recommended).

## Out of scope

- `StatDetailModal.tsx` (PR 2)
- `AssignTutorModal.tsx` (PR 3)
- Inline `<select>` per sin-tutor row (PR 3)
- The "Asignar Tutor" button in the sin-tutor section header (PR 3)
