# Design: Módulo Ministerios

## Approach

Clone the Familia module pattern exactly. The difference: ministerios have a direct `lider_id` FK + a many-to-many `servidores` pivot (`ministerio_persona`), while familias only have the pivot. The controller syncs servidores but does NOT include the lider in the pivot.

## Files to Create

### 1. `database/migrations/xxxx_xx_xx_xxxxxx_create_ministerio_persona_table.php`

Pivot table for servidores:
- `id` (PK)
- `ministerio_id` (FK → ministerios, cascade on delete)
- `persona_id` (FK → personas, cascade on delete)
- `rol` (string, nullable) — valid: `lider`, `servidor`, `colaborador`, `coordinador`, `otro`
- `timestamps()`
- Unique composite index on `[ministerio_id, persona_id]`

### 2. `app/Models/Ministerio.php` (modify)

Add:
```php
public function servidores()
{
    return $this->belongsToMany(Persona::class, 'ministerio_persona')
        ->withPivot('rol')
        ->withTimestamps();
}
```

### 3. `app/Models/Persona.php` (modify)

Add:
```php
public function ministeriosComoLider()
{
    return $this->hasMany(Ministerio::class, 'lider_id');
}

public function ministeriosComoServidor()
{
    return $this->belongsToMany(Ministerio::class, 'ministerio_persona')
        ->withPivot('rol')
        ->withTimestamps();
}
```

### 4. `app/Http/Controllers/Gestor/MinisterioController.php`

Follows `FamiliaController` pattern: index with `withCount('servidores')` + search/pagination, create with persona list, store with validation + `sync()` servidores (excluding lider_id from pivot), show/edit with eager-loaded servidores, destroy with cascade detach.

Validation rules:
- `nombre`: required, string, max:255
- `descripcion`: nullable, string, max:1000
- `lider_id`: nullable, integer, exists:personas,id
- `servidores`: nullable, array
- `servidores.*.persona_id`: required_with:servidores, integer, exists:personas,id
- `servidores.*.rol`: required_with:servidores, string, in:lider,servidor,colaborador,coordinador,otro

Store logic:
1. Create ministerio with nombre, descripcion, lider_id
2. Filter servidores to exclude lider_id
3. Sync filtered servidores to pivot

### 5. `resources/js/pages/Gestor/Ministerios/Index.tsx`

Mirrors `Familias/Index.tsx`:
- Permission gating: `canCreate`, `canEdit`, `canDelete`, `canView` from `ver|crear|editar|eliminar_ministerios`
- Table columns: Nombre, Líder (name), Servidores (count badge), Acciones
- Search input filters by nombre
- Pagination with same controls
- Empty state with Church icon
- Delete confirmation dialog

### 6. `resources/js/pages/Gestor/Ministerios/Create.tsx`

Mirrors `Familias/Create.tsx`:
- Fields: nombre (Input), descripcion (Textarea), lider (select), servidores (ServidorSelector)
- Lider dropdown: lists all personas, nullable
- ServidorSelector excludes the selected lider from available personas
- Submit via `post(route('gestor.ministerios.store'))`

### 7. `resources/js/pages/Gestor/Ministerios/Edit.tsx`

Mirrors `Familias/Edit.tsx`:
- Pre-fills nombre, descripcion, lider_id
- Loads existing servidores from `ministerio.servidores` relationship
- ServidorSelector with current servidores, excluding lider from available
- Submit via `put(route('gestor.ministerios.update', ministerio.id))`

### 8. `resources/js/pages/Gestor/Ministerios/Show.tsx`

Mirrors `Familias/Show.tsx`:
- Header with back arrow, ministerio name, servidor count, Edit/Delete buttons
- Card: nombre + descripcion
- Card: Líder info with user avatar
- Servidores table: Nombre completo, Rol (color-coded badges)
- Rol label map: `lider`→Líder, `servidor`→Servidor, `colaborador`→Colaborador, `coordinador`→Coordinador, `otro`→Otro
- Empty state: "Este ministerio aún no tiene servidores asignados."

### 9. `resources/js/pages/Gestor/Ministerios/Partials/ServidorSelector.tsx`

Mirrors `MemberSelector.tsx` with:
- `PersonaLite` and `SelectedServidor` interfaces (same shape)
- Ministry-specific `ROL_OPTIONS`: `lider`, `servidor`, `colaborador`, `coordinador`, `otro`
- Color map for each role
- Same search/add/remove/change-rol UX pattern
- Excludes the selected `liderId` from available personas

## Files to Modify

### 10. `routes/web.php`

Add after familias routes (before Roles):
```php
use App\Http\Controllers\Gestor\MinisterioController;

// Ministerios
Route::get('/ministerios', [MinisterioController::class, 'index'])
    ->middleware('can:ver_ministerios')->name('ministerios.index');
Route::get('/ministerios/create', [MinisterioController::class, 'create'])
    ->middleware('can:crear_ministerios')->name('ministerios.create');
Route::post('/ministerios', [MinisterioController::class, 'store'])
    ->middleware('can:crear_ministerios')->name('ministerios.store');
Route::get('/ministerios/{ministerio}', [MinisterioController::class, 'show'])
    ->middleware('can:ver_ministerios')->name('ministerios.show');
Route::get('/ministerios/{ministerio}/edit', [MinisterioController::class, 'edit'])
    ->middleware('can:editar_ministerios')->name('ministerios.edit');
Route::put('/ministerios/{ministerio}', [MinisterioController::class, 'update'])
    ->middleware('can:editar_ministerios')->name('ministerios.update');
Route::delete('/ministerios/{ministerio}', [MinisterioController::class, 'destroy'])
    ->middleware('can:eliminar_ministerios')->name('ministerios.destroy');
```

### 11. `resources/js/layouts/GestorLayout.tsx`

Add between Familias and Roles:
```tsx
{ name: 'Ministerios', href: route('gestor.ministerios.index'), active: route().current('gestor.ministerios.*'), icon: Church },
```

Import `Church` from lucide-react.

### 12. `database/seeders/RolesAndPermissionsSeeder.php`

In admin `syncPermissions`, add `crear_ministerios`, `editar_ministerios`, `eliminar_ministerios` after `ver_ministerios`.

## Permission Gating Summary

| Area | Read | Create | Edit | Delete |
|------|------|--------|------|--------|
| Routes | `can:ver_ministerios` | `can:crear_ministerios` | `can:editar_ministerios` | `can:eliminar_ministerios` |
| Index UI | View button | Create button | Edit button | Delete button |
| Nav item | `ver_ministerios` only | — | — | — |
| Admin role | ✅ | ✅ (new) | ✅ (new) | ✅ (new) |
