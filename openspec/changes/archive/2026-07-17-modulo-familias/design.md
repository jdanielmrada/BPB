# Design: Módulo de Núcleos Familiares (Familias CRUD)

## Technical Approach

Follow `PersonaController` patterns verbatim: `Inertia::render` for all responses, `$request->validate()` for validation, `redirect()->route()->with('success')` for flash messages. Member management uses `sync()` on the `familia_persona` pivot — atomic replace matching the `syncPermissions` pattern in `RoleController`. The DB column is `rol` (confirmed in migration line 21), not `rol_familiar`.

## Architecture Decisions

### Decision: Pivot sync strategy

| Option | Tradeoff | Decision |
|--------|----------|----------|
| `sync()` | Atomic replace. Loses detached rows cleanly. Simple. | **Chosen** |
| `attach` + `detach` manually | Less atomic. More code. No benefit. | Rejected |
| `syncWithoutDetaching` | Accumulates stale pivot rows over time. | Rejected |

**Rationale**: `sync()` matches the `syncPermissions` pattern in `RoleController` and the spec's "add and remove members during edit" scenario. One call, no manual reconciliation.

### Decision: Member selector — server-loaded vs client-fetched

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Load all personas in `create()` / `edit()` | Single render pass. Client-side filter. No extra endpoint. | **Chosen** |
| Fetch on type (API endpoint) | More complex. Extra route. Needed only for >500 personas. | Rejected |

**Rationale**: Personas list is small (congregational scope). Client-side filter on `nombres`/`apellidos` is instant. If the list grows beyond ~200, a debounced API endpoint can be added later without changing the component contract.

### Decision: Nav item permission gating

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Always render nav item (current pattern) | User clicks → 403 from route middleware. Simple. Consistent with existing Personas/Shield nav. | **Chosen** |
| Conditional render with `permissions.includes('ver_familias')` | Different from existing pattern. Duplicates auth logic. | Rejected |

**Rationale**: The existing `GestorLayout` renders all nav items unconditionally. Route-level `can:` middleware handles authorization. Changing this pattern would create inconsistency and require the shared `permissions` prop in sidebar state.

## Data Flow: Member Sync (Store)

```
Browser                    FamiliaController              DB
  │                             │                         │
  │ POST /gestor/familias       │                         │
  │ {nombre, miembros:          │                         │
  │  [{persona_id, rol}]}       │                         │
  │────────────────────────────>│                         │
  │                             │ validate nombre +       │
  │                             │ miembros.*.persona_id   │
  │                             │ miembros.*.rol          │
  │                             │                         │
  │                             │ Familia::create(nombre) │
  │                             │────────────────────────>│
  │                             │         ← id            │
  │                             │                         │
  │                             │ sync(miembros)          │
  │                             │────────────────────────>│
  │                             │   DETACH any existing   │
  │                             │   ATTACH with rol       │
  │                             │         ← ok            │
  │                             │                         │
  │  ← 302 /gestor/familias     │                         │
  │    with success flash       │                         │
```

Same flow for update — `validate` then `$familia->update(nombre)` and `$familia->personas()->sync(miembros)`.

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `app/Http/Controllers/Gestor/FamiliaController.php` | Create | Full CRUD controller, 7 methods |
| `resources/js/pages/Gestor/Familias/Index.tsx` | Create | Searchable table, member count badge, permission-gated actions, pagination |
| `resources/js/pages/Gestor/Familias/Create.tsx` | Create | `useForm` + `post`, nombre input + MemberSelector |
| `resources/js/pages/Gestor/Familias/Edit.tsx` | Create | `useForm` + `put`, pre-filled from `familia` prop + current miembros |
| `resources/js/pages/Gestor/Familias/Show.tsx` | Create | Family info card, member table with rol badges, placeholder sections |
| `resources/js/pages/Gestor/Familias/Partials/MemberSelector.tsx` | Create | Search personas, add with rol dropdown, remove selected. Shared by Create + Edit |
| `routes/web.php` | Modify | Import `FamiliaController`, add 7 routes in gestor auth group |
| `resources/js/layouts/GestorLayout.tsx` | Modify | Add 1 nav item between Personas and Roles |

## Interfaces / Contracts

**Validation rules (store & update)**:
```php
'nombre'   => 'required|string|max:255',
'miembros' => 'nullable|array',
'miembros.*.persona_id' => 'required|integer|exists:personas,id',
'miembros.*.rol' => 'required|string|in:padre,madre,hijo,conyuge,tutor,otro',
```

**Index prop shape**:
```ts
{ familias: PaginationProps, filters: { search?: string } }
// PaginationProps: { data: Familia[], links, current_page, last_page, total }
// Familia: { id, nombre, personas_count: number }
```

**Create/Edit prop shape**:
```ts
{ personas: { id: number, nombres: string, apellidos: string }[] }
// Edit also receives: { familia: { id, nombre, personas: [{id, nombres, apellidos, pivot: {rol}}] } }
```

**MemberSelector contract**: Receives `availablePersonas`, `selectedMembers[]`, `onAdd(id, rol)`, `onRemove(id)`. Returns nothing — manages internal search state.

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit (Pest) | Validation rules (nombre required, miembros.*.rol in: list) | `tests/Unit/FamiliaControllerTest.php` — direct validator assertions |
| Integration (Pest) | CRUD flow: create family+members → list → edit roles → delete → verify detach | `tests/Feature/FamiliaCrudTest.php` — HTTP assertions, DB assertions on pivot |
| Integration (Pest) | Authorization: 403 for each route when user lacks the permission | `tests/Feature/RouteAuthorizationTest.php` — extend existing test with familias routes |

TDD cycle: RED (write failing test) → GREEN (implement minimum) → REFACTOR → VERIFY (full suite).

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No migration required. Existing `familias` and `familia_persona` tables are already in place. Rollback: revert routes commit, remove controller + 4 view files + MemberSelector, remove nav item.

## Open Questions

- None. Schema, permissions, pivot column name (`rol`), and existing patterns are all confirmed.
