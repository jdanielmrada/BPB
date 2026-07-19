# Public Events Specification

## Purpose

Improvements to the public events page: pagination with "Cargar más" and soft-deleted event visibility.

## Requirements

### Requirement: Public Events Pagination

The public `EventController::index` SHALL replace `->get()` with `->paginate(9)`. The events response SHALL include pagination metadata (`current_page`, `last_page`, `next_page_url`). The React `Events/Index.tsx` SHALL render a "Cargar más eventos" button below the grid when `current_page < last_page`. Clicking the button SHALL request `?page=N` while preserving active filters (category, status, q). New events SHALL be appended to the existing grid.

#### Scenario: Load first page with 9 events

- GIVEN 15 upcoming events exist
- WHEN user visits `/eventos`
- THEN 9 events SHALL be displayed
- AND a "Cargar más eventos" button SHALL be visible

#### Scenario: Load more preserves filters

- GIVEN user has filtered by category "youth" yielding 12 results
- WHEN user clicks "Cargar más eventos"
- THEN page 2 events (3 remaining) SHALL be appended to the grid
- AND the "youth" category filter SHALL remain active

#### Scenario: No more pages — button hidden

- GIVEN 9 or fewer events match the current filters
- WHEN user visits the page
- THEN no "Cargar más eventos" button SHALL be displayed

---

### Requirement: Cancelled Event Visibility

Soft-deleted events (with `deleted_at` set) SHALL appear in the public listing with a "Cancelado" badge instead of being excluded. The public `EventController::show` SHALL render soft-deleted events (HTTP 200) with a prominent "Evento cancelado" banner instead of returning 404. The `EventStatus` TypeScript type SHALL include `'cancelled'`. The model's `status()` method SHALL return `'cancelled'` when `trashed()` is true. Cancelled events SHALL be excluded from the "Eventos relacionados" section.

#### Scenario: Cancelled event appears in listing with badge

- GIVEN an event soft-deleted from the gestor
- WHEN a public user visits `/eventos`
- THEN the event SHALL appear in the grid
- AND an "Evento cancelado" badge SHALL overlay the event card

#### Scenario: Cancelled event show page renders without 404

- GIVEN a soft-deleted event with slug "conferencia-2025"
- WHEN user visits `/eventos/conferencia-2025`
- THEN the page SHALL render with HTTP 200
- AND an "Evento cancelado" banner SHALL be displayed prominently
- AND the event content (name, description, location) SHALL still be visible

#### Scenario: Cancelled events excluded from related

- GIVEN a cancelled event and 3 active upcoming events
- WHEN user views an active event's detail page
- THEN the cancelled event SHALL NOT appear in the "Eventos relacionados" section
