# Proposal: Módulo Discipulado

## Intent

Track mentorship assignments with full audit history and statistics. Today `pastor_id` changes silently overwrite — no trail, no stats, dashboard is mock data.

## Scope

### In Scope
- `Discipulado_historial` migration + model: audit trail of every pastor_id change
- Enhanced persona panel: "Discipulado" section (current tutor, last 3 history entries, days-without-tutor)
- Live Discipulado dashboard on `/gestor/dashboard`: distribution bar chart (Tailwind bars), top tutores, personas sin tutor
- Auto-record history in `PersonaController::update` when `pastor_id` differs from stored value
- `gestionar_Discipulado` Spatie permission (seed + admin assign; superadmin Gate::before bypass)
- Dashboard JSON endpoint: `GET /gestor/Discipulado/stats`

### Out of Scope
- Email notifications, auto-assignment rules, separate persona Show page
- Chart library (recharts unavailable; Tailwind CSS bars only)
- History from Create/Edit forms (already use PersonaForm; trigger in controller)

## Capabilities

### New Capabilities
- `Discipulado-historial`: Migration, model, auto-recording pastor_id changes with actor tracking
- `Discipulado-dashboard`: Stats endpoint + dashboard UI with distribution chart and aggregate metrics

### Modified Capabilities
- `authorization`: Add `gestionar_Discipulado` to permission seeder and route-protection map

## Approach

**Data**: `Discipulado_historial` (persona_id, tutor_anterior_id?, tutor_nuevo_id?, fecha_cambio, cambiado_por FK→users, motivo?). Persona gets `historialDiscipulado()` HasMany.

**Logic**: `update()` compares old/new `pastor_id` pre-save; inserts historial when values differ. Explicit in controller, not model hook.

**UI**: Index.tsx panel gains 5th "Discipulado" card. Dashboard replaces mock stats with real data. Charts: Tailwind-coloured div bars.

**Permission**: `gestionar_Discipulado` gates the stats endpoint. Admin gets it; profesor sees panel only.

## Affected Areas

| Area | Impact |
|------|--------|
| `PersonaController::update` | Modified — history recording |
| `Personas/Index.tsx` | Modified — Discipulado panel card |
| `Gestor/Dashboard.tsx` | Modified — real stats |
| `routes/web.php` | Modified — new stats route |
| `RolesAndPermissionsSeeder` | Modified — new permission |
| New: migration `Discipulado_historial` | New table |
| New: `DiscipuladoHistorial` model | New model |
| New: `DiscipuladoController` | Stats endpoint |

## Risks

| Risk | Mitigation |
|------|------------|
| Dashboard query perf on large tables | Index `pastor_id`, `tutor_nuevo_id` |
| Duplicate history on double-save | Compare pre-save; upsert guard |
| Tailwind bars less polished than recharts | Simple design; swap later if needed |

## Rollback Plan

Revert migration → remove permission from seeder + re-seed → delete route/controller → panel degrades gracefully (pastor field stays intact). No persona data loss.

## Dependencies

None. Uses existing `pastor_id`, `cargos_mentores`, Spatie.

## Success Criteria

- [ ] `pastor_id` change creates `Discipulado_historial` row with actor tracked
- [ ] Panel shows current tutor + last 3 history entries + time-without-tutor
- [ ] Dashboard renders real distribution chart, top mentors, untutored count
- [ ] `gestionar_Discipulado` gates dashboard endpoint
- [ ] Pest tests: old≠new inserts, old=new no-op, null↔tutor both directions
