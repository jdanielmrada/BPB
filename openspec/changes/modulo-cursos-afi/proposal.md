# Proposal: Módulo de Gestión de Cursos AFI

## Intent

Los cursos (`afi_courses`) existen en la base de datos con 11 registros sembrados, se muestran en páginas públicas, pero NO tienen gestión administrativa (sin controller, vistas, rutas ni permisos). Además, un mismo curso (ej. "Sanidad Interior") se dicta varias veces en distintas fechas — no hay entidad "edición de curso" que modele esa realidad. Los cursos también están forzados a pertenecer a un nivel AFI, cuando deberían poder existir sin nivel.

## Current State

- **Tabla `afi_courses`**: `id`, `afi_level_id` (FK constrained, NOT NULL), `name_es/en`, `summary_es/en`, `order`, `duration_hours`, timestamps. 11 cursos sembrados.
- **Modelo `AfiCourse`**: `level()` BelongsTo, `name()`, `summary()`. Sin relación inversa a ediciones.
- **Páginas públicas**: `CourseCard`/`CourseGrid` muestran cursos. Sin rutas gestor.
- **Permisos**: 26 permisos existentes. AFI tiene: `ver_afi`, `inscribir_estudiante`, `evaluar_proyecto`, `gestionar_niveles`, `gestionar_modulos`. No existe `gestionar_cursos`.

## Scope

### In Scope
- Gestor CRUD para `afi_courses` (index, create, store, edit, update, destroy)
- Nueva tabla `curso_ediciones` con campos: `afi_course_id`, `fecha_inicio`, `fecha_fin`, `profesor_id` (FK personas), `ubicacion`, `estado`, `capacidad_maxima`
- Modelo `CursoEdicion` con relaciones
- CRUD de ediciones anidado al curso (create/store dentro del contexto de un curso)
- Tabla pivot/enrollment: `curso_edicion_estudiante` (FK `persona_id` + `curso_edicion_id`) con inscripción/desinscripción
- Migración: hacer `afi_courses.afi_level_id` nullable, quitar cascadeOnDelete, reemplazar con set null on delete
- Nuevo permiso `gestionar_cursos` asignado a admin (no a profesor ni estudiante)
- Navegación: "Cursos" en sub-menú AFI del GestorLayout, gated by `gestionar_cursos`
- Rutas protegidas con `can:gestionar_cursos`
- 4 nuevos permisos total (26 → 30): `gestionar_cursos` + 3 permisos `curso_evento_*` (reservados — sin rutas ni lógica aún, solo sembrados para consumo futuro)

### Out of Scope
- Vista pública de ediciones de curso (solo gestor)
- Inscripción pública/self-service a ediciones
- Asistencia, calificaciones o progreso del estudiante en ediciones
- Relación curso↔módulo (los módulos ya tienen su gestor; los cursos son independientes)
- Migración de cursos existentes (los 11 cursos mantienen su `afi_level_id`)
- Eventos curso (los 3 permisos `curso_evento_*` son placeholder — sin modelo/vista/ruta)

## Approach

### Data Layer
1. **Migration** para hacer `afi_courses.afi_level_id` nullable (`->nullable()->change()`) y cambiar `onDelete('cascade')` → `onDelete('set null')`.
2. **Migration** para crear `curso_ediciones` con FK `afi_course_id`, `profesor_id`, `fecha_inicio` (date), `fecha_fin` (date nullable), `ubicacion` (string), `estado` (string default 'activo'), `capacidad_maxima` (integer nullable).
3. **Migration** para crear `curso_edicion_estudiante` pivot: `persona_id` + `curso_edicion_id`, timestamps.

### Business Logic
4. **`CursoController`** (Gestor) — CRUD estándar siguiendo patrón `CohorteController`: index paginado con filtro por nivel, create/store/edit/update/destroy. `afi_level_id` opcional en formulario.
5. **`CursoEdicionController`** (Gestor) — rutas anidadas: `/{curso}/ediciones/create`, `/{curso}/ediciones/{edicion}/edit`. Index de ediciones mostrado en Show del curso. Store con validación de fechas.
6. **`CursoEdicionEstudianteController`** — inscribir/desinscribir personas en una edición (desde Show de edición).
7. **Modelos**: `AfiCourse` actualizado con `ediciones()` HasMany y `level()` BelongsTo sin cascade. `CursoEdicion` con `curso()`, `profesor()`, `estudiantes()`. Pivot `CursoEdicionEstudiante` con `persona()`, `edicion()`.

### UI & Navigation
8. Vistas React: `Gestor/Afi/Cursos/Index`, `Create`, `Edit`, `Show` (con listado de ediciones), y `Ediciones/Create`, `Ediciones/Edit` siguiendo patrón Cohorte (tabla + formulario shadcn/ui).
9. **GestorLayout**: agregar sub-item "Cursos" con icono `BookOpen`, href `gestor.cursos.index`, permiso `gestionar_cursos`. Actualizar `isAfiOpen` inicial y `afiSubItems`.

### Permissions
10. `RolesAndPermissionsSeeder`: agregar `gestionar_cursos` + 3 `curso_evento_*` (placeholder). Admin recibe `gestionar_cursos`. Actualizar test count: 26 → 30 perms, admin de 19 → 20.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `database/migrations/` | New (3), Modified (1) | Nuevas tablas + alter `afi_courses` |
| `app/Models/AfiCourse.php` | Modified | Agregar `ediciones()`, ajustar `level()` |
| `app/Models/` | New (2) | `CursoEdicion`, `CursoEdicionEstudiante` |
| `app/Http/Controllers/Gestor/` | New (3) | `CursoController`, `CursoEdicionController`, `CursoEdicionEstudianteController` |
| `routes/web.php` | Modified | Rutas gestor para cursos + ediciones anidadas |
| `resources/js/pages/Gestor/Afi/` | New (6) | Cursos Index/Create/Edit/Show + Ediciones Create/Edit |
| `resources/js/layouts/GestorLayout.tsx` | Modified | Sub-item "Cursos" en menú AFI |
| `database/seeders/RolesAndPermissionsSeeder.php` | Modified | 4 nuevos permisos, admin recibe `gestionar_cursos` |
| `tests/Feature/RolesAndPermissionsSeederTest.php` | Modified | Actualizar conteos: 26→30, admin 19→20 |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Hacer nullable `afi_level_id` rompe queries que asumen FK siempre presente | Low | Los 11 cursos actuales mantienen su level; el cambio es solo en schema |
| `cascadeOnDelete` → `set null` podría dejar cursos huérfanos al borrar un nivel | Low | Es el comportamiento deseado — cursos sin nivel son válidos |
| El patrón anidado `/{curso}/ediciones/` puede generar rutas largas | Low | Solo 2 niveles de anidamiento; consistente con Laravel resource nesting |

## Rollback Plan

1. Revertir migraciones en orden inverso
2. Eliminar rutas del grupo `gestor.cursos`
3. Remover sub-item "Cursos" de GestorLayout
4. Quitar permisos `gestionar_cursos` y `curso_evento_*` del seeder
5. En caso de datos ya insertados en `curso_ediciones` o pivot: restaurar backup de BD

## Dependencies

- `afi_levels` (existente) — cursos pueden referenciar niveles (opcional)
- `personas` (existente) — FK profesor_id en ediciones
- `spatie/laravel-permission` — permisos nuevos

## Success Criteria

- [ ] CRUD de cursos funcional desde gestor (crear, listar, editar, eliminar)
- [ ] CRUD de ediciones anidado al curso (crear, editar dentro del show del curso)
- [ ] Inscripción/desinscripción de personas en ediciones
- [ ] Cursos pueden existir sin nivel (`afi_level_id = null`)
- [ ] Permiso `gestionar_cursos` gated en rutas, navegación y siembra
- [ ] 30 permisos totales (26 + 4 nuevos), admin con 20
- [ ] Tests existentes (`RolesAndPermissionsSeederTest`) actualizados sin romper
