# Eventos CRUD Specification

## Purpose

Gestor CRUD for events with image upload, ministerio assignment via pivot (`event_ministerio`), and soft deletes via Laravel SoftDeletes.

## Requirements

### Requirement: Evento CRUD Operations

The system SHALL provide create, read, update, soft-delete, and restore operations for events. Each evento MUST have `name_es`, `name_en`, `slug`, `category`, `starts_at`, and `location`. It MAY have `ends_at`, `image_path`, bilingual excerpt/description/agenda/speakers, `is_featured`, and `ministerios` via belongsToMany pivot.

| Operation | Route | Permission |
|-----------|-------|-----------|
| List | `GET /gestor/eventos` | `ver_eventos` |
| Create form | `GET /gestor/eventos/create` | `crear_eventos` |
| Store | `POST /gestor/eventos` | `crear_eventos` |
| Show | `GET /gestor/eventos/{evento}` | `ver_eventos` |
| Edit form | `GET /gestor/eventos/{evento}/edit` | `editar_eventos` |
| Update | `PUT /gestor/eventos/{evento}` | `editar_eventos` |
| Delete | `DELETE /gestor/eventos/{evento}` | `eliminar_eventos` |
| Restore | `PATCH /gestor/eventos/{id}/restore` | `eliminar_eventos` |

#### Scenario: Create event with image and ministerios

- GIVEN an authenticated user with `crear_eventos`
- WHEN user submits `name_es: "Retiro Juvenil"`, `name_en: "Youth Retreat"`, `slug: "retiro-juvenil"`, `category: "youth"`, `starts_at: "2026-08-15 09:00"`, `location: "Campamento Emanuel"`, `image: <file>`, `ministerios: [3, 7]`
- THEN an `Event` record SHALL be created with the submitted fields
- AND the image SHALL be stored as a hashed filename in `storage/app/public/events/`
- AND the `event_ministerio` pivot SHALL contain rows for ministerio IDs 3 and 7

#### Scenario: Create event with ends_at before starts_at — rejected

- GIVEN an authenticated user with `crear_eventos`
- WHEN user submits `starts_at: "2026-08-15 09:00"` and `ends_at: "2026-08-14 18:00"`
- THEN validation SHALL fail with a field error on `ends_at`

#### Scenario: Edit event replacing image

- GIVEN an existing event with `image_path: "events/old.jpg"` and user with `editar_eventos`
- WHEN user submits the form with a new image file
- THEN `image_path` SHALL be updated to the new hashed filename
- AND the old file SHALL be deleted from `storage/app/public/events/`

#### Scenario: Edit event keeping current image

- GIVEN an existing event with `image_path: "events/photo.jpg"` and user with `editar_eventos`
- WHEN user submits the form without a new image file
- THEN `image_path` SHALL remain `"events/photo.jpg"`

#### Scenario: Edit event updating ministerios

- GIVEN an event assigned to ministerios [3, 7] and user with `editar_eventos`
- WHEN user submits `ministerios: [3, 9]` (adds 9, removes 7)
- THEN the pivot SHALL contain only IDs 3 and 9

#### Scenario: Unauthorized access returns 403

- GIVEN a user lacking `ver_eventos`
- WHEN requesting any `GET /gestor/eventos*` route
- THEN the response SHALL be HTTP 403

---

### Requirement: Evento Listing (Index)

The index SHALL display a paginated table (10 per page) with columns: Nombre, Categoría, Fecha inicio, Ubicación, Estado, Ministerios (count badge), and Acciones (Edit/Delete buttons). The `Estado` column SHALL display: `upcoming`, `ongoing`, `past`, or `cancelled` (for soft-deleted events). Filters SHALL include a search input (name_es/name_en LIKE), category dropdown, and status dropdown. A "Nuevo Evento" button SHALL link to the create form when the user has `crear_eventos`.

#### Scenario: Search by event name

- GIVEN events "Retiro Jóvenes" (name_es) and "Family Conference" (name_en)
- WHEN user searches "retiro"
- THEN only "Retiro Jóvenes" SHALL appear in results
- AND "Family Conference" SHALL NOT appear

#### Scenario: Filter by category

- GIVEN events with categories "youth", "conference", and "worship"
- WHEN user selects "youth" from the category dropdown
- THEN only youth events SHALL appear

#### Scenario: Filter by cancelled status

- GIVEN one cancelled (soft-deleted) event and two upcoming events
- WHEN user selects "cancelled" from the status dropdown
- THEN only the cancelled event SHALL appear
- AND its Estado badge SHALL read "Cancelado"

#### Scenario: Empty state when no results

- GIVEN no events match the selected filters
- WHEN user loads the index
- THEN an empty-state message SHALL be displayed with guidance to adjust filters

---

### Requirement: Evento Detail (Show)

The show view SHALL display all event fields: name (bilingual), category, dates, location, image, excerpt/description/agenda/speakers (bilingual), is_featured, and assigned ministerios list. Edit and Delete action buttons SHALL be gated by `editar_eventos` and `eliminar_eventos` respectively.

#### Scenario: Show event with ministerios

- GIVEN an event assigned to ministerios "Alabanza" and "Jóvenes"
- WHEN a user with `ver_eventos` views the event detail
- THEN all event fields SHALL be rendered
- AND "Alabanza" and "Jóvenes" SHALL appear in the ministerios list
- AND Edit and Delete buttons SHALL be visible

---

### Requirement: Evento Soft Delete and Restore

Deleting an event SHALL use Laravel SoftDeletes — the record remains with `deleted_at` set. A confirmation dialog SHALL warn: "¿Estás seguro? El evento aparecerá como cancelado en la página pública." Only users with `eliminar_eventos` MAY delete. Soft-deleted events SHALL remain visible in the gestor index with "Cancelado" status. Users with `eliminar_eventos` MAY restore a soft-deleted event, clearing `deleted_at`.

#### Scenario: Soft delete event

- GIVEN an event and user with `eliminar_eventos`
- WHEN user clicks Delete and confirms the dialog
- THEN `deleted_at` SHALL be set to the current timestamp
- AND the event SHALL remain in the database
- AND the gestor index SHALL show the event with "Cancelado" status
- AND a success flash message SHALL appear

#### Scenario: Restore soft-deleted event

- GIVEN a soft-deleted event and user with `eliminar_eventos`
- WHEN user clicks Restore
- THEN `deleted_at` SHALL be set to null
- AND the event's status SHALL return to its computed value (upcoming/ongoing/past)

---

### Requirement: Image Upload Validation

Image uploads SHALL be validated: max 5MB, allowed MIME types `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/svg+xml`. Files SHALL be stored with a hashed name via `storeAs()` in the `events` disk subdirectory. The image field is OPTIONAL on create and edit.

#### Scenario: Image exceeds 5MB — rejected

- GIVEN a user submits an image file larger than 5120 KB
- WHEN the form is submitted
- THEN validation SHALL fail with a max-size error

#### Scenario: Invalid file type — rejected

- GIVEN a user submits a `.pdf` file as the image
- WHEN the form is submitted
- THEN validation SHALL fail with a MIME type error

#### Scenario: No image on create — accepted

- GIVEN a user submits the create form without an image
- WHEN the event is created
- THEN `image_path` SHALL be null
- AND a placeholder SHALL be displayed in the gestor views
