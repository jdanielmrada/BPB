<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LoginController extends Controller
{
    public function showLoginForm()
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        // Verificar si la cuenta está inactiva antes de intentar loguear
        $user = \App\Models\User::where('email', $request->email)->first();
        if ($user && !$user->activo) {
            return back()->withErrors([
                'email' => 'Esta cuenta de acceso ha sido deshabilitada por el administrador.',
            ])->onlyInput('email');
        }

        if (Auth::attempt(array_merge($credentials, ['activo' => true]), $request->boolean('remember'))) {
            $request->session()->regenerate();

            // Si debe cambiar contraseña, redirigir al formulario de cambio obligatorio
            if (Auth::user()->debe_cambiar_password) {
                return redirect()->route('gestor.password.cambiar');
            }

            return redirect()->intended(route('gestor.dashboard'));
        }

        return back()->withErrors([
            'email' => 'Las credenciales proporcionadas no coinciden con nuestros registros.',
        ])->onlyInput('email');
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
