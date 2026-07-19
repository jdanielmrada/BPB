# Proposal: Módulo de Gestión de Eventos

## Intent

BPB tiene un módulo público de eventos completo (listado, detalle, filtros, buscador) pero el admin no puede gestionarlos — no existe controller, vistas, rutas ni navegación en el gestor. Esto obliga a manipular eventos directamente en la base de datos.

## Current State

- **Tabla `events`**: 15 columnas — slug único, nombres bilingües, categoría, fechas, ubicación, image_path, excerpt/description/agenda/speakers bilingües, is_featured, timestamps. Sin soft deletes, sin pivot ministerios.
- **Modelo `Event`**: fillable + casts (datetime, boolean) + helpers `name()`, `excerpt()`, `description()`, `status()`. Sin relaciones.
- **`EventController` público**: `index()` con filtros (category/status/search) usando `->get()` sin paginación; `show()` con 3 eventos relacionados.
- **Rutas públicas**: `/eventos` y `/eventos/{event:slug}`.
- **Vistas React**: `Events/Index.tsx` (hero, sticky filters, grid 3-col), `Events/Show.tsx`, `EventCard`.
- **Permisos**: `ver_eventos`, `crear_eventos`, `editar_eventos`, `eliminar_eventos` existen en el seeder (30 total). Solo `ver_eventos` está asignado (admin, profesor, estudiante). Los 3 de CRUD no los tiene NADIE.
- **Seeder demo**: `EventsDemoSeeder` con 7 eventos (6 upcoming + 1 past).
- **TypeScript**: `EventModel`, `EventCategory`, `EventStatus` definidos en `types/index.ts`.

## Scope

### In Scope
- Gestor CRUD completo: controller (`EventoGestorController`), vistas React (Index/Create/Edit/Show), rutas `gestor.eventos.*`
- Pivot `event_ministerio` (event_id + ministerio_id, unique constraint)
- Relación `ministerios()` belongsToMany en modelo Event
- Soft deletes en eventos (trait `SoftDeletes`, columna `deleted_at`, pública muestra "Evento cancelado")
- Upload de imágenes (local disk, 5MB max, jpg/png/webp/gif/svg)
- Asignación de permisos CRUD a admin; profesor/estudiante mantienen solo `ver_eventos`
- Nav item "Eventos" en GestorLayout (entre Ministerios y Roles, icono `Calendar`)
- Paginación "Cargar más" en Events/Index público
- Traits `HasHistory` en modelo Event (consistente con Ministerio)
- Tests de integración (Pest)

### Out of Scope
- Registro/RSVP público a eventos
- Vista calendario
- Notificaciones o recordatorios
- Mejoras a la UX pública más allá del "Cargar más"

## Approach

### Data Layer
1. Migration: `event_ministerio` pivot (event_id + ministerio_id, FK cascade, unique)
2. Migration: `soft_deletes` en events
3. Modelo Event: agregar `SoftDeletes`, `HasHistory`, `ministerios()` belongsToMany, `scopeNotCancelled()`

### Business Logic
4. `EventoGestorController`: CRUD siguiendo patrón `MinisterioController` (index paginado, store con sync de ministerios vía pivot, image upload a storage/app/public/events)
5. Public `EventController`: reemplazar `->get()` por `->paginate(9)`, endpoint `?page=N` para "Cargar más", excluir soft-deleted de listados públicos, show 404 si deleted
6. `FormRequest`: `StoreEventRequest` / `UpdateEventRequest` con validación de imagen

### UI & Navigation
7. Vistas React: `Gestor/Eventos/Index` (tabla + paginación), `Create`/`Edit` (formulario con image input + ministerio multi-select searchable), `Show` (detalle con ministerios asignados)
8. `MinisterioSelector`: componente searchable multi-select (patrón `MemberSelector` de Familias)
9. `GestorLayout`: agregar "Eventos" entre Ministerios y Roles y Permisos, icon Calendar, gated by `ver_eventos`

### Permissions
10. Seeder: admin recibe `crear_eventos`, `editar_eventos`, `eliminar_eventos` (22 permisos total). Authorization spec: nuevo mapeo eventos en tabla permission-to-route.

## Affected Areas

| Area | Impact | Files |
|------|--------|-------|
| DB schema | New (1), Modified (1) | `event_ministerio`, alter `events` (+deleted_at) |
| Model | Modified | `app/Models/Event.php` |
| Controller | New (1) | `app/Http/Controllers/Gestor/EventoGestorController.php` |
| Controller | Modified | `app/Http/Controllers/EventController.php` |
| Form Requests | New (2) | `StoreEventRequest`, `UpdateEventRequest` |
| Routes | Modified | `routes/web.php` (gestor.eventos.* + public page param) |
| React views | New (4) | `Gestor/Eventos/{Index,Create,Edit,Show}.tsx` |
| React components | New (1) | `Gestor/Eventos/Partials/MinisterioSelector.tsx` |
| React views | Modified | `Events/Index.tsx` (paginación "Cargar más") |
| Layout | Modified | `GestorLayout.tsx` (nav item + Calendar icon) |
| Seeder | Modified | `RolesAndPermissionsSeeder.php` (admin +3 perms) |
| Tests | New (1) | `tests/Feature/EventoGestorTest.php` |
| Specs | Modified (2) | `authorization`, `gestor-navigation` |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Soft deletes rompen queries existentes que no filtran deleted_at | Low | Agregar `scopeNotCancelled()` y usarlo en controller público |
| Upload de imágenes sin sanitización | Med | Validar MIME type + tamaño en FormRequest; usar `storeAs()` con nombre hasheado |
| Pivot sync sin validación podría dejar ministerios huérfanos al borrar un ministerio | Low | FK cascade en pivot — al borrar ministerio se limpia automáticamente |
| "Cargar más" con filtros activos requiere preservar query params | Low | Pasar filtros como props y appendearlos a la request AJAX de paginación |

## Rollback Plan

1. Revertir migraciones (drop pivot + drop soft_deletes column)
2. Eliminar rutas `gestor.eventos.*`
3. Remover nav item "Eventos" de GestorLayout
4. Quitar 3 permisos CRUD de admin en seeder
5. Revertir `EventController` público a `->get()` sin paginación

## Dependencies

- `Ministerio` (existente) — FK en pivot event_ministerio
- `spatie/laravel-permission` — 3 permisos ya existen, solo se asignan
- Laravel Storage (local disk) — sin dependencia externa

## Success Criteria

- [ ] CRUD de eventos funcional desde gestor (crear, listar, editar, eliminar con soft delete)
- [ ] Pivot event_ministerio permite asignar/desasignar ministerios en create/edit
- [ ] Upload de imágenes funciona con validación de tamaño y formato
- [ ] Soft delete: evento eliminado no aparece en listado público, show retorna "cancelado"
- [ ] Nav item "Eventos" visible solo para admin (gated por `ver_eventos`), entre Ministerios y Roles
- [ ] "Cargar más" en página pública carga siguiente página de 9 eventos preservando filtros
- [ ] Admin tiene `crear_eventos`, `editar_eventos`, `eliminar_eventos` tras fresh seed
- [ ] Tests de integración cubren CRUD, validación de imagen, soft delete y relación ministerios
