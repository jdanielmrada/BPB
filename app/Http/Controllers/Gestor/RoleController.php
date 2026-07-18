<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function index()
    {
        // Traer roles con conteo de permisos y de usuarios asociados
        $roles = Role::with('permissions')
            ->withCount('users')
            ->orderBy('name')
            ->get();

        return Inertia::render('Gestor/Roles/Index', [
            'roles' => $roles,
        ]);
    }

    public function create()
    {
        $permissions = Permission::orderBy('name')->get();

        return Inertia::render('Gestor/Roles/Create', [
            'permissions' => $permissions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name',
            'permissions' => 'nullable|array',
            'permissions.*' => 'string|exists:permissions,name',
        ], [
            'name.unique' => 'Ya existe un rol con este nombre.',
            'name.required' => 'El nombre del rol es obligatorio.'
        ]);

        $role = Role::create(['name' => $validated['name']]);

        if (!empty($validated['permissions'])) {
            $role->syncPermissions($validated['permissions']);
        }

        return redirect()->route('gestor.roles.index')->with('success', 'Rol creado correctamente.');
    }

    public function edit(Role $role)
    {
        // Authorization: route middleware `can:gestionar_roles` (or Gate::before for
        // superadmin) already authorized the caller. The hardcoded role-name check
        // is removed — superadmin is now just another role managed by permissions,
        // and the only remaining domain rule is the self-role protection
        // (handled in destroy).

        $role->load('permissions');
        $permissions = Permission::orderBy('name')->get();

        return Inertia::render('Gestor/Roles/Edit', [
            'role' => $role,
            'assignedPermissions' => $role->permissions->pluck('name'),
            'permissions' => $permissions,
        ]);
    }

    public function update(Request $request, Role $role)
    {
        // Authorization handled by route middleware `can:gestionar_roles`.

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name,' . $role->id,
            'permissions' => 'nullable|array',
            'permissions.*' => 'string|exists:permissions,name',
        ], [
            'name.unique' => 'Ya existe un rol con este nombre.',
            'name.required' => 'El nombre del rol es obligatorio.'
        ]);

        // Guard: the 'superadmin' role is the gate-bypass key for the entire app
        // (see Gate::before in AuthServiceProvider). Renaming it would silently
        // break authorization for every user that relies on the bypass and lock
        // the system out. Reject any rename attempt with 422.
        if ($role->name === 'superadmin' && $validated['name'] !== 'superadmin') {
            return back()->withErrors(['name' => 'El rol "superadmin" no puede ser renombrado porque es la clave del bypass de Gate::before.'])->withInput();
        }

        $role->update(['name' => $validated['name']]);
        $role->syncPermissions($validated['permissions'] ?? []);

        return redirect()->route('gestor.roles.index')->with('success', 'Rol actualizado correctamente.');
    }

    public function destroy(Role $role)
    {
        // Authorization: route middleware `can:gestionar_roles` (or Gate::before).
        // Self-role deletion protection stays as a domain rule — a user must not be
        // able to lock themselves out by deleting their own active role.
        if (auth()->user()->hasRole($role->name)) {
            return redirect()->route('gestor.roles.index')->withErrors(['error' => 'No puedes eliminar un rol que tu propia cuenta de usuario posee actualmente.']);
        }

        // Guard: the 'superadmin' role is the gate-bypass key for the entire app
        // (see Gate::before in AuthServiceProvider). Deleting it would break the
        // runtime bypass for every user and cause universal lockout.
        if ($role->name === 'superadmin') {
            return back()->withErrors(['error' => 'El rol "superadmin" no puede ser eliminado porque es la clave del bypass de Gate::before.']);
        }

        $role->delete();

        return redirect()->route('gestor.roles.index')->with('success', 'Rol eliminado correctamente.');
    }
}
