# Familia CRUD Specification

## Purpose

Full CRUD over `familias` with many-to-many `familia_persona` pivot supporting `rol_familiar` field. Access gated by `ver_familias`, `crear_familias`, `editar_familias`, `eliminar_familias` permissions.

## Requirements

### Requirement: Family CRUD Operations

The system SHALL provide create, read, update, and delete operations for family groups. Each family MUST have a `nombre`. Families SHALL be ordered alphabetically by `nombre`.

| Operation | Route | Permission |
|-----------|-------|-----------|
| List | `GET /gestor/familias` | `ver_familias` |
| Create form | `GET /gestor/familias/create` | `crear_familias` |
| Store | `POST /gestor/familias` | `crear_familias` |
| Show | `GET /gestor/familias/{familia}` | `ver_familias` |
| Edit form | `GET /gestor/familias/{familia}/edit` | `editar_familias` |
| Update | `PUT /gestor/familias/{familia}` | `editar_familias` |
| Delete | `DELETE /gestor/familias/{familia}` | `eliminar_familias` |

#### Scenario: Create family with members and roles

- **GIVEN** an authenticated user with `crear_familias`
- **WHEN** the user submits `nombre: "Familia López"` with miembros `[{persona_id: 1, rol: "padre"}, {persona_id: 2, rol: "hijo"}]`
- **THEN** a `Familia` record SHALL be created with `nombre: "Familia López"`
- **AND** the pivot table SHALL contain two rows with correct `rol_familiar` values

#### Scenario: Create family without members (empty family)

- **GIVEN** an authenticated user with `crear_familias`
- **WHEN** the user submits `nombre: "Familia Gómez"` with no miembros
- **THEN** a `Familia` record SHALL be created
- **AND** no pivot rows SHALL be inserted

#### Scenario: Edit family name

- **GIVEN** an existing family `Familia López` and user with `editar_familias`
- **WHEN** the user updates `nombre` to `"Familia López García"`
- **THEN** the family `nombre` SHALL be updated
- **AND** existing miembros SHALL remain unchanged

#### Scenario: Unauthorized access returns 403

- **GIVEN** a user lacking `ver_familias`
- **WHEN** requesting any `GET /gestor/familias*` route
- **THEN** the response SHALL be HTTP 403

---

### Requirement: Member Management

The system SHALL allow adding, removing, and re-roling personas within a family via the many-to-many pivot. Valid `rol_familiar` values: `padre`, `madre`, `hijo`, `conyuge`, `tutor`, `otro`. A persona MAY belong to multiple families.

#### Scenario: Add and remove members during edit

- **GIVEN** a family with persona A and user with `editar_familias`
- **WHEN** the user submits miembros adding persona B and removing persona A
- **THEN** the pivot SHALL contain only persona B
- **AND** persona A SHALL be preserved as a `Persona` record

#### Scenario: Change member role during edit

- **GIVEN** a family with persona A as `hijo` and user with `editar_familias`
- **WHEN** the user changes persona A's `rol_familiar` to `tutor`
- **THEN** the pivot row for persona A SHALL reflect `rol_familiar: "tutor"`

---

### Requirement: Family Listing

The family index SHALL display a paginated list (10 per page) showing `nombre` and member count for each family. A search input SHALL filter families by `nombre` using a LIKE query.

#### Scenario: Search families by name

- **GIVEN** families named "López" and "Gómez" exist
- **WHEN** the user searches "Lóp"
- **THEN** only "López" SHALL appear in results

#### Scenario: Empty state when no families exist

- **GIVEN** the `familias` table is empty
- **WHEN** the user loads the index
- **THEN** an empty-state message SHALL be displayed

---

### Requirement: Family Detail

The show view SHALL display the family `nombre` and a member table listing each persona's name and `rol_familiar`.

#### Scenario: Show family with members and roles

- **GIVEN** family "López" with persona A (padre) and persona B (hijo)
- **WHEN** the user views family detail
- **THEN** `nombre: "López"` SHALL be displayed
- **AND** the member table SHALL show persona A with role "padre" and persona B with role "hijo"

---

### Requirement: Delete Safety

Deleting a family SHALL detach all pivot members but SHALL NOT delete the associated `Persona` records.

#### Scenario: Delete family detaches members

- **GIVEN** family "López" with personas A and B
- **WHEN** a user with `eliminar_familias` deletes the family
- **THEN** the `Familia` record SHALL be removed
- **AND** the pivot rows SHALL be removed
- **AND** personas A and B SHALL remain as `Persona` records
