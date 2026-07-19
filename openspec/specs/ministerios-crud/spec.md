# Ministerios CRUD Specification

## Purpose

Define the full CRUD operations for ministerios (ministries), with lider (direct FK) and servidores (many-to-many pivot via `ministerio_persona`).

## Requirements

### Requirement: Ministerio CRUD Operations

The system SHALL provide create, read, update, and delete operations for ministries. Each ministerio MUST have a `nombre` and MAY have a `descripcion` and `lider_id`. Ministerios SHALL be ordered alphabetically by `nombre`.

| Operation | Route | Permission |
|-----------|-------|-----------|
| List | `GET /gestor/ministerios` | `ver_ministerios` |
| Create form | `GET /gestor/ministerios/create` | `crear_ministerios` |
| Store | `POST /gestor/ministerios` | `crear_ministerios` |
| Show | `GET /gestor/ministerios/{ministerio}` | `ver_ministerios` |
| Edit form | `GET /gestor/ministerios/{ministerio}/edit` | `editar_ministerios` |
| Update | `PUT /gestor/ministerios/{ministerio}` | `editar_ministerios` |
| Delete | `DELETE /gestor/ministerios/{ministerio}` | `eliminar_ministerios` |

#### Scenario: Create ministerio with lider and servidores

- **GIVEN** an authenticated user with `crear_ministerios`
- **WHEN** the user submits `nombre: "Alabanza"`, `descripcion: "Equipo de música"`, `lider_id: 5`, `servidores: [{persona_id: 8, rol: "servidor"}, {persona_id: 12, rol: "coordinador"}]`
- **THEN** a `Ministerio` record SHALL be created with the submitted fields
- **AND** the `ministerio_persona` pivot SHALL contain two rows with correct `rol` values
- **AND** the lider (persona_id=5) SHALL NOT appear in the pivot table

#### Scenario: Create ministerio without servidores

- **GIVEN** an authenticated user with `crear_ministerios`
- **WHEN** the user submits `nombre: "Intercesión"` with no servidores
- **THEN** a `Ministerio` record SHALL be created
- **AND** no pivot rows SHALL be inserted

#### Scenario: Edit ministerio name and lider

- **GIVEN** an existing ministerio "Alabanza" with lider_id=5 and user with `editar_ministerios`
- **WHEN** the user updates `nombre` to "Alabanza y Adoración" and `lider_id` to 7
- **THEN** the ministerio SHALL reflect both changes
- **AND** existing servidores SHALL remain unchanged

#### Scenario: Unauthorized access returns 403

- **GIVEN** a user lacking `ver_ministerios`
- **WHEN** requesting any `GET /gestor/ministerios*` route
- **THEN** the response SHALL be HTTP 403

---

### Requirement: Servidor Management via Pivot

The system SHALL allow adding, removing, and re-roling servidores within a ministerio via the `ministerio_persona` pivot. Valid `rol` values: `lider`, `servidor`, `colaborador`, `coordinador`, `otro`. A persona MAY serve in multiple ministerios. The `lider_id` FK on the ministerio table SHALL remain independent of the pivot — the líder SHALL NOT be synced as a servidor.

#### Scenario: Add and remove servidores during edit

- **GIVEN** a ministerio with servidor persona A and user with `editar_ministerios`
- **WHEN** the user submits servidores adding persona B and removing persona A
- **THEN** the pivot SHALL contain only persona B
- **AND** persona A SHALL be preserved as a `Persona` record

#### Scenario: Change servidor rol during edit

- **GIVEN** a ministerio with persona A as `servidor` and user with `editar_ministerios`
- **WHEN** the user changes persona A's `rol` to `coordinador`
- **THEN** the pivot row for persona A SHALL reflect `rol: "coordinador"`

#### Scenario: Lider not duplicated in pivot

- **GIVEN** a ministerio with lider_id=5 and servidores including persona 5
- **WHEN** the controller syncs servidores
- **THEN** persona 5 SHALL NOT be inserted into the pivot if they are already the lider

---

### Requirement: Ministerio Listing

The ministerio index SHALL display a paginated list (10 per page) showing `nombre`, lider name, and servidor count. A search input SHALL filter by `nombre` using a LIKE query.

#### Scenario: Search ministerios by name

- **GIVEN** ministerios "Alabanza" and "Intercesión" exist
- **WHEN** the user searches "Alab"
- **THEN** only "Alabanza" SHALL appear in results

#### Scenario: Empty state when no ministerios exist

- **GIVEN** the `ministerios` table is empty
- **WHEN** the user loads the index
- **THEN** an empty-state message SHALL be displayed

---

### Requirement: Ministerio Detail

The show view SHALL display the ministerio `nombre`, `descripcion`, lider name, and a servidores table listing each persona's name and `rol`.

#### Scenario: Show ministerio with lider and servidores

- **GIVEN** ministerio "Alabanza" with lider persona A and servidores B (servidor) and C (coordinador)
- **WHEN** the user views ministerio detail
- **THEN** `nombre: "Alabanza"` and lider name SHALL be displayed
- **AND** the servidores table SHALL show persona B with role "servidor" and persona C with role "coordinador"

---

### Requirement: Delete Safety

Deleting a ministerio SHALL detach all pivot servidores but SHALL NOT delete the associated `Persona` records. The `lider_id` FK uses `ON DELETE SET NULL`.

#### Scenario: Delete ministerio detaches servidores

- **GIVEN** ministerio "Alabanza" with servidores A and B
- **WHEN** a user with `eliminar_ministerios` deletes the ministerio
- **THEN** the `Ministerio` record SHALL be removed
- **AND** the pivot rows SHALL be removed
- **AND** personas A and B SHALL remain as `Persona` records
