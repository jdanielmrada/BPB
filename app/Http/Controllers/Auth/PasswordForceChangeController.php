<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class PasswordForceChangeController extends Controller
{
    /**
     * Muestra la pantalla obligatoria de cambio de contraseña.
     */
    public function showChangeForm()
    {
        // Si ya cambió la contraseña, redirigir al dashboard directamente
        if (!Auth::user()->debe_cambiar_password) {
            return redirect()->route('gestor.dashboard');
        }

        return Inertia::render('Auth/ForceChangePassword');
    }

    /**
     * Procesa la actualización de la contraseña del usuario.
     */
    public function updatePassword(Request $request)
    {
        $user = Auth::user();

        if (!$user->debe_cambiar_password) {
            return redirect()->route('gestor.dashboard');
        }

        $request->validate([
            'password' => 'required|string|min:8|confirmed',
        ], [
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
        ]);

        if ($request->password === '12345678') {
            return back()->withErrors([
                'password' => 'No puedes utilizar la contraseña temporal por defecto. Por favor ingresa una nueva.',
            ]);
        }

        // Actualizar contraseña y desactivar bandera
        $user->update([
            'password' => Hash::make($request->password),
            'debe_cambiar_password' => false,
        ]);

        return redirect()->route('gestor.dashboard')->with('success', 'Contraseña actualizada con éxito. ¡Bienvenido al sistema!');
    }
}
