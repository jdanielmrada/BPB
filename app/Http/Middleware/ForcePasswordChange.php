<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ForcePasswordChange
{
    public function handle(Request $request, Closure $next)
    {
        if (Auth::check() && Auth::user()->debe_cambiar_password) {
            // Permitir sólo la ruta del formulario de cambio forzado, la acción de guardado y el logout
            if (!$request->routeIs('gestor.password.cambiar') && 
                !$request->routeIs('gestor.password.update') && 
                !$request->routeIs('gestor.logout') &&
                !$request->routeIs('logout')) {
                return redirect()->route('gestor.password.cambiar');
            }
        }

        return $next($request);
    }
}
