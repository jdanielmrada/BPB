# Persona Search API Specification

## Purpose

Server-side JSON endpoint for searching personas by name, used by enrollment and other multi-select UIs that need to look up people from the directorio.

## Requirements

### Requirement: Persona Search Endpoint

The system SHALL provide a search endpoint at `GET /gestor/personas/search?q={query}`. The endpoint SHALL require gestor authentication but SHALL NOT require a specific permission — any authenticated gestor user MAY access it. It SHALL return a JSON array of matching personas with `id`, `nombres`, and `apellidos` fields. The search SHALL only execute when the query has 4 or more characters; shorter queries SHALL return an empty array. Results SHALL be capped at a maximum of 20.

#### Scenario: Search with 4 or more characters

- GIVEN an authenticated gestor user
- WHEN the user requests `GET /gestor/personas/search?q=Juan`
- THEN the response SHALL be a JSON array of up to 20 matching personas
- AND each item SHALL contain `id`, `nombres`, and `apellidos`

#### Scenario: Search with fewer than 4 characters returns empty

- GIVEN an authenticated gestor user
- WHEN the user requests `GET /gestor/personas/search?q=Ju`
- THEN the response SHALL be an empty JSON array `[]`

#### Scenario: No results for unmatched query

- GIVEN an authenticated gestor user
- WHEN the user requests `GET /gestor/personas/search?q=zzzzzz`
- THEN the response SHALL be an empty JSON array `[]`

#### Scenario: Results capped at 20

- GIVEN more than 20 personas matching the query
- WHEN the user searches
- THEN the response SHALL contain at most 20 results

#### Scenario: Unauthenticated request is rejected

- GIVEN no authenticated session
- WHEN the user requests the search endpoint
- THEN the response SHALL redirect to login or return HTTP 401

#### Scenario: Search matches partial nombres or apellidos

- GIVEN a persona named "Juan Pérez"
- WHEN the user searches with "Juan" or "Pérez"
- THEN that persona SHALL appear in the results
