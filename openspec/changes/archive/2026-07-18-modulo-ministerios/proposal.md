# Proposal: Módulo Ministerios

## Intent

Activate the existing `ministerios` DB shell into a full CRUD module with servidores (many-to-many pivot), matching the Familia module pattern. Admin currently only has `ver_ministerios` — needs the 3 write permissions to manage ministries.

## Scope

### In Scope
- `ministerio_persona` pivot migration (ministerio_id, persona_id, rol)
- MinisterioController CRUD (index/search/paginate, create, store, show, edit, update, destroy)
- 4 React views: Index, Create, Edit, Show + ServidorSelector partial (mirrors MemberSelector)
- 7 routes under `can:` middleware (ver/crear/editar/eliminar_ministerios)
- "Ministerios" nav item in GestorLayout between Familias and Roles
- Admin role gains `crear|editar|eliminar_ministerios` (from 1 to 4 ministerio perms)

### Out of Scope
- Ministerio-to-Ministerio hierarchy
- Calendar/scheduling for ministries
- Public-facing ministry pages

## Capabilities

### New Capabilities
- `ministerios-crud`: Full CRUD over ministerios with servidores pivot, gated by 4 permissions

### Modified Capabilities
- `authorization`: Add ministerio route map entries; admin gets 3 missing ministerio write permissions
- `gestor-navigation`: Add "Ministerios" nav item between Familias and Roles

## Approach

Clone FamiliaController pattern exactly: index with `withCount('servidores')` + search/pagination, create with persona list, store with sync of servidores pivot, show/edit with eager-loaded servidores, destroy with cascade detach. ServidorSelector partial mirrors MemberSelector with ministerio-specific roles (`lider`, `servidor`, `colaborador`, `coordinador`, `otro`). Routes follow the explicit 7-route pattern (not `Route::resource`).

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/Models/Ministerio.php` | Modified | Add `servidores()` belongsToMany |
| `app/Models/Persona.php` | Modified | Add reverse relationships |
| `database/migrations/` | New | `create_ministerio_persona_table` |
| `app/Http/Controllers/Gestor/` | New | `MinisterioController.php` |
| `routes/web.php` | Modified | 7 ministerio routes + import |
| `resources/js/layouts/GestorLayout.tsx` | Modified | Nav item injection |
| `resources/js/pages/Gestor/Ministerios/` | New | 4 views + ServidorSelector partial |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modified | Admin gets 3 more perms |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Admin perm count change breaks seeder test | Medium | Update `RolesAndPermissionsSeederTest` assertions |
| lider_id duplicated in pivot | Low | UI excludes selected líder from servidor picker; controller does NOT sync líder as servidor |
| Nav ordering conflicts with future modules | Low | Insert between Familias and Roles as specified |

## Rollback Plan

Drop `ministerio_persona` migration, revert model relationships, remove controller/routes/views, revert seeder and nav changes. Git revert of the change PR.

## Dependencies

- Existing `ministerios` table and `Ministerio` model (already present)
- 4 ministerio permissions already seeded (no new permission creation needed)

## Success Criteria

- [ ] Ministerio CRUD works end-to-end (create, list, view, edit, delete)
- [ ] Servidores pivot sync works with rol assignment
- [ ] Admin can access all ministerio routes; estudiante gets 403
- [ ] "Ministerios" nav item visible only to users with `ver_ministerios`
- [ ] Permission seeder test passes with updated admin count
