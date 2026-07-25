<?php

namespace App\Http\Controllers\Gestor;

use App\Actions\EnforceRoleHierarchy;
use App\Actions\HierarchyViolationException;
use App\Http\Controllers\Controller;
use App\Models\CargosMentores;
use App\Models\Persona;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class UsuarioGestorController extends Controller
{
    /**
     * Actualiza el cargo eclesiástico de la persona.
     *
     * Cargo is now decoupled from Spatie system roles:
     *   - Allowed values come from the `cargos_mentores` table (not hardcoded)
     *   - The field is nullable (a person may have no ecclesiastical cargo)
     *   - The admin@bpb.com root email protection remains as a domain safeguard
     */
    public function updateCargo(Request $request, Persona $persona)
    {
        // Authorization: route middleware `can:gestionar_cargos` (or Gate::before for
        // superadmin) already authorized the caller. We keep the admin@bpb.com root
        // email business rule intact as a domain-level safeguard.

        // El usuario admin@bpb.com jamas puede cambiar de cargo
        if ($persona->email === 'admin@bpb.com' || ($persona->user && $persona->user->email === 'admin@bpb.com')) {
            return redirect()->back()->withErrors(['error' => 'El cargo del usuario root (admin@bpb.com) no puede ser modificado.']);
        }

        $validated = $request->validate([
            'cargo' => ['nullable', 'string', \Illuminate\Validation\Rule::in(CargosMentores::pluck('cargo')->all())],
        ]);

        $cargo = $validated['cargo'] ?? null;

        $persona->update(['cargo' => $cargo]);

        return redirect()->back()->with('success', 'Cargo eclesiástico actualizado correctamente.');
    }

    /**
     * Crea un acceso de usuario para la persona.
     */
    public function storeUser(Request $request, Persona $persona)
    {
        // Validar que la persona no tenga ya un usuario
        if ($persona->user) {
            return redirect()->back()->withErrors(['email' => 'Esta persona ya tiene un acceso de usuario registrado.']);
        }

        $validated = $request->validate([
            'email' => 'required|email|max:255|unique:users,email',
            'roles' => 'nullable|array',
            'roles.*' => 'exists:roles,name',
        ]);

        // Enforce role hierarchy: the auth user may not grant a role equal to or
        // higher than their own. Convert the exception to a 422-ish validation error.
        try {
            EnforceRoleHierarchy::handle($request->user(), $validated['roles'] ?? []);
        } catch (HierarchyViolationException $e) {
            return redirect()->back()->withErrors(['roles' => $e->getMessage()]);
        }

        $user = User::create([
            'name' => "{$persona->nombres} {$persona->apellidos}",
            'email' => $validated['email'],
            'password' => Hash::make('12345678'),
            'persona_id' => $persona->id,
            'debe_cambiar_password' => true,
            'activo' => true,
        ]);

        // Asignar los roles de Spatie seleccionados (o vacíos si no se marca ninguno)
        $user->syncRoles($validated['roles'] ?? []);

        return redirect()->back()->with('success', 'Acceso de usuario creado correctamente. La contraseña temporal por defecto es "12345678".');
    }

    /**
     * Actualiza las credenciales de acceso de usuario para la persona.
     */
    public function updateUser(Request $request, Persona $persona)
    {
        if (!$persona->user) {
            return redirect()->back()->withErrors(['email' => 'Esta persona no tiene una cuenta de usuario registrada.']);
        }

        // El usuario admin@bpb.com jamas puede cambiar de role o de email
        if ($persona->user->email === 'admin@bpb.com') {
            if ($request->email !== 'admin@bpb.com') {
                return redirect()->back()->withErrors(['email' => 'El correo del usuario root (admin@bpb.com) no puede ser modificado.']);
            }
            if ($request->has('roles') && !in_array('superadmin', $request->roles)) {
                return redirect()->back()->withErrors(['roles' => 'El usuario root siempre debe conservar el rol de superadmin.']);
            }
        }

        $validated = $request->validate([
            'email' => 'required|email|max:255|unique:users,email,' . $persona->user->id,
            'password' => 'nullable|string|min:8',
            'roles' => 'nullable|array',
            'roles.*' => 'exists:roles,name',
        ]);

        // Enforce role hierarchy on the payload (skip for the root admin email —
        // the rule above guarantees the role list contains superadmin already).
        if (!($persona->user->email === 'admin@bpb.com')) {
            try {
                EnforceRoleHierarchy::handle($request->user(), $validated['roles'] ?? []);
            } catch (HierarchyViolationException $e) {
                return redirect()->back()->withErrors(['roles' => $e->getMessage()]);
            }
        }

        $data = [
            'email' => $validated['email']
        ];

        if (!empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        $persona->user->update($data);

        // Sincronizar los roles de Spatie seleccionados (para admin@bpb.com, aseguramos que conserve superadmin)
        $rolesToSync = $validated['roles'] ?? [];
        if ($persona->user->email === 'admin@bpb.com' && !in_array('superadmin', $rolesToSync)) {
            $rolesToSync[] = 'superadmin';
        }

        $persona->user->syncRoles($rolesToSync);

        return redirect()->back()->with('success', 'Credenciales de acceso actualizadas correctamente.');
    }

    /**
     * Habilita o deshabilita la cuenta de acceso de una persona para proteger la integridad de datos.
     */
    public function toggleAccess(Persona $persona)
    {
        if ($persona->user) {
            if ($persona->user->email === 'admin@bpb.com') {
                return redirect()->back()->withErrors(['error' => 'La cuenta root (admin@bpb.com) no puede ser deshabilitada.']);
            }

            $nuevoEstado = !$persona->user->activo;
            $persona->user->update(['activo' => $nuevoEstado]);

            $statusStr = $nuevoEstado ? 'habilitado' : 'deshabilitado';
            return redirect()->back()->with('success', "Acceso de usuario {$statusStr} correctamente.");
        }

        return redirect()->back()->withErrors(['error' => 'Esta persona no posee un acceso de usuario registrado.']);
    }

    /**
     * Resetea la contraseña de un usuario. Solo para administradores.
     */
    public function resetPassword(Request $request, Persona $persona)
    {
        if (!$persona->user) {
            return redirect()->back()->withErrors(['error' => 'Esta persona no tiene una cuenta de usuario.']);
        }

        if ($persona->user->email === 'admin@bpb.com') {
            return redirect()->back()->withErrors(['error' => 'No se puede resetear la contraseña del usuario root.']);
        }

        $validated = $request->validate([
            'password' => 'required|string|min:8|confirmed',
        ], [
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'password.confirmed' => 'La confirmación no coincide.',
        ]);

        $persona->user->update([
            'password' => Hash::make($validated['password']),
            'debe_cambiar_password' => false,
        ]);

        return redirect()->back()->with('success', 'Contraseña actualizada correctamente.');
    }
}
