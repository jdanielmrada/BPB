# Proposal: Módulo de Núcleos Familiares (Familias CRUD)

## Intent

Enable staff to manage family groups independently — currently familia data is only visible inline within Personas views. Full CRUD with granular permissions brings familias to parity with the existing Personas module.

## Scope

### In Scope
- `FamiliaController` with index, create, store, show, edit, update, destroy
- React views: Index (searchable list), Create (name + member selector with `rol`), Edit (add/remove members, change roles), Show (name + member list)
- 7 gestor routes (`gestor.familias.*`) with per-action `can:` middleware
- GestorLayout nav item: "Familias" with `Users` icon
- Member selector: search `Persona` by name, attach with `rol` dropdown (padre/madre/hijo/conyuge/tutor/otro)
- Delete cascades pivot detach via FK; personas are preserved

### Out of Scope
- Print-optimized view, bulk import/export
- Family tree visualization
- New migrations or schema changes (existing table: `nombre` only — `direccion`, `telefono`, `notas` are not yet columns)

## Capabilities

> **Schema discrepancy found**: the `familias` table has only `nombre` (no `direccion`, `telefono`, `notas`). The proposal builds against the actual schema.

### New Capabilities
- `familia-crud`: full CRUD over `familias` + many-to-many `familia_persona` pivot with `rol` field

### Modified Capabilities
- `authorization`: add `familias.*` routes to the permission-to-route map (ver/crear/editar/eliminar_familias already seeded)
- `gestor-navigation`: add "Familias" nav item between "Personas" and "Roles y Permisos"

## Approach

Follow `PersonaController` / `RoleController` patterns exactly:

**Controller** — `app/Http/Controllers/Gestor/FamiliaController.php`:
- `index()`: `Familia::with('personas')->orderBy('nombre')->paginate(10)`, search by `nombre`, render `Gestor/Familias/Index`
- `create()`: load available personas, render `Gestor/Familias/Create`
- `store()`: validate `nombre` + `miembros[]` with `persona_id` + `rol`; `Familia::create` then `sync(miembros)`
- `show(Familia)`: eager load `personas`, render `Gestor/Familias/Show`
- `edit(Familia)`: load current miembros + all personas, render `Gestor/Familias/Edit`
- `update()`: validate + `sync(miembros)` with roles
- `destroy()`: delete (FK cascade detaches pivot)

**Views** — `resources/js/pages/Gestor/Familias/`:
- Match existing Tailwind 4, Radix UI, and Lucide icon patterns from Personas views
- `Index.tsx`: table with nombre, member count, search bar, permission-gated actions
- `Create.tsx` / `Edit.tsx`: form with shared `MiembroSelector` component — searchable persona list + `rol` dropdown per member
- `Show.tsx`: family name card + member table with roles; note: `direccion`/`telefono`/`notas` are placeholder-only until schema is extended

**Routes** — granular `can:` middleware matching Personas pattern:
```
GET    /familias           -> index   (can:ver_familias)
GET    /familias/create    -> create  (can:crear_familias)
POST   /familias           -> store   (can:crear_familias)
GET    /familias/{familia} -> show    (can:ver_familias)
GET    /familias/{f}/edit  -> edit    (can:editar_familias)
PUT    /familias/{familia} -> update  (can:editar_familias)
DELETE /familias/{familia} -> destroy (can:eliminar_familias)
```

**Navigation** — add to `GestorLayout.tsx` navItems array, between Personas and Roles.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/Http/Controllers/Gestor/FamiliaController.php` | New | Full CRUD controller |
| `resources/js/pages/Gestor/Familias/*` | New | 4 views (Index, Create, Edit, Show) |
| `routes/web.php` | Modified | +7 routes in gestor group + import |
| `resources/js/layouts/GestorLayout.tsx` | Modified | +1 nav item |
| `openspec/specs/authorization/spec.md` | Modified | Added `familias.*` to permission-to-route map |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Schema mismatch — `direccion`/`telefono`/`notas` columns absent from migration | Already true | Show view uses placeholder UI for these fields; future migration can add them seamlessly |
| Member selector performance for large persona lists | Low | Search filter limits results client-side; paginate if > 100 personas |
| Sync vs attach for pivot on update | Low | Use `sync()` for atomic replace — matches existing detach/attach pattern |

## Rollback Plan

- Revert routes commit, remove nav item, delete controller + 4 view files. No data migration needed — delete new `familias` rows manually if test data was created.

## Dependencies

- None external. Persona model, Familias permissions, and pivot table are already in place.

## Success Criteria

- [ ] Admin can create/edit/delete families with members and roles at `/gestor/familias`
- [ ] Profesor sees read-only list; Estudiante gets 403 for all `gestor.familias.*`
- [ ] Delete family preserves all member Personas (only pivot detaches)
- [ ] Search filters families by `nombre` correctly
- [ ] Member selector in Create/Edit allows adding/removing personas with role assignment
