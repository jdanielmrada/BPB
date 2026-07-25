<?php

namespace App\Http\Controllers;

use App\Models\Ministerio;
use App\Models\Persona;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('About');
    }

    public function misionVision(): Response
    {
        return Inertia::render('MissionVision');
    }

    public function pastores(): Response
    {
        $pastores = Persona::where('cargo', 'Pastor')
            ->orderBy('apellidos')
            ->get()
            ->map(fn (Persona $p) => [
                'id' => $p->id,
                'nombres' => $p->nombres,
                'apellidos' => $p->apellidos,
                'nombre_completo' => $p->nombre_completo,
                'email' => $p->email,
                'telefono' => $p->telefono,
                'profesion' => $p->profesion,
            ]);

        return Inertia::render('NuestrosPastores', [
            'pastores' => $pastores,
        ]);
    }

    public function ministerios(): Response
    {
        $ministerios = Ministerio::with('lider')
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (Ministerio $m) => [
                'id' => $m->id,
                'nombre' => $m->nombre,
                'descripcion' => $m->descripcion,
                'lider' => $m->lider ? [
                    'id' => $m->lider->id,
                    'nombre_completo' => $m->lider->nombre_completo,
                ] : null,
            ]);

        $total = Ministerio::count();

        return Inertia::render('MinisteriosPublicos', [
            'ministerios' => $ministerios,
            'total' => $total,
            'showAll' => false,
        ]);
    }

    public function ministeriosTodos(): Response
    {
        $ministerios = Ministerio::with('lider')
            ->orderBy('nombre')
            ->get()
            ->map(fn (Ministerio $m) => [
                'id' => $m->id,
                'nombre' => $m->nombre,
                'descripcion' => $m->descripcion,
                'lider' => $m->lider ? [
                    'id' => $m->lider->id,
                    'nombre_completo' => $m->lider->nombre_completo,
                ] : null,
            ]);

        return Inertia::render('MinisteriosPublicos', [
            'ministerios' => $ministerios,
            'total' => $ministerios->count(),
            'showAll' => true,
        ]);
    }
}
