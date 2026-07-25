# Proposal: Cédula + Familia Batch Creation

## Intent

Streamline persona registration with cédula deduplication (block duplicate registrations) and optional batch family creation — all from within the Create Persona form. Today every persona is registered in isolation; family grouping requires a separate manual step in the Familias module.

## Scope

### In Scope
- Add `cedula` column to `personas` table (string, unique, required on create)
- AJAX endpoint `GET /gestor/personas/cedula-check` for live uniqueness validation
- Show red banner (server-rendered) when cédula already exists; block form submission
- Collapsible "Miembros familiares" section in `Create.tsx` with dynamic add/remove rows
- Auto-create `Familia` (`nombre = "Familia {Apellidos}"`, editable) when family members present
- Link all members (main persona + added family) via `familia_persona` pivot with role

### Out of Scope
- Cédula edit on the existing Edit form (personas/{id}/edit)
- Family management within Edit persona
- Batch update of existing family records
- Frontend search-as-you-type for cédula (on-blur check only)

## Capabilities

### New Capabilities
- `cedula-persona`: cédula field on persona (migration, model, validation) and a dedicated uniqueness-check API endpoint
- `familia-auto-creation`: auto-create a familia record from within the persona creation flow when family members are provided

### Modified Capabilities
- `familia-crud`: the familia table gains an auto-creation path triggered by persona registration (not just manual CRUD)

## Approach

**Data layer**: New migration `add_cedula_to_personas_table` — `$table->string('cedula')->unique()->after('id')`. Model $fillable + `cedula`.

**API**: `GET /gestor/personas/cedula-check?cedula=X` returns JSON `{ exists, id, nombres, apellidos }`. Registered before `{persona}` route to avoid route-model binding collision.

**Controller (`store`)**: Validate `cedula: required|string|unique:personas`. After persona creation, if `familia_miembros[]` present: create `Familia`, sync pivot with main persona (rol=`otro`) + each family member.

**Frontend**: Cédula field as first field in `PersonaForm`. On blur → `axios.get` → show/hide banner. Collapsible section at form bottom using `useFieldArray`-style state with add/remove.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `database/migrations/` | New | `add_cedula_to_personas_table` |
| `app/Models/Persona.php` | Modified | Add `cedula` to $fillable |
| `app/Http/Controllers/Gestor/PersonaController.php` | Modified | store(): cédula validation, familia auto-creation |
| `routes/web.php` | Modified | New `/personas/cedula-check` route |
| `resources/js/pages/Gestor/Personas/Create.tsx` | Modified | State for familia fields, collapsible section, AJAX check |
| `resources/js/pages/Gestor/Personas/Partials/PersonaForm.tsx` | Modified | Cédula field first; familia collapsible at bottom |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Cédula-format inconsistency (V vs E, dashes) | Medium | Strip non-digits before uniqueness check; document format expectations |
| Family auto-creation leaves orphaned familia if later steps fail | Low | Wrap in `DB::transaction` |
| Existing duplicate cédulas in prod when migration runs | Medium | Run migration only after backfill; consider nullable initial deploy then tighten to required |

## Rollback Plan

1. Remove cédula check route from `web.php`
2. Rollback `add_cedula_to_personas_table` migration
3. Remove `cedula` from Persona $fillable
4. Revert `PersonaForm.tsx` and `Create.tsx` state changes
5. Orphaned `Familia` records from auto-creation: delete via SQL `DELETE FROM familias WHERE id NOT IN (SELECT DISTINCT familia_id FROM familia_persona)` if needed

## Dependencies

- N/A (no external API or library dependency)

## Success Criteria

- [ ] New persona with unique cédula + family registers in one submit (persona + familia + pivot rows created atomically)
- [ ] Duplicate cédula shows red banner with existing name, blocks submission
- [ ] Persona without family members creates only the persona record
- [ ] `cedula` field appears before `nombres` in the form
