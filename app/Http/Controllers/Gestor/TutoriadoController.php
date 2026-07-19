<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\Persona;
use Inertia\Inertia;
use Inertia\Response;

class TutoriadoController extends Controller
{
    public function dashboard(): Response
    {
        $totalPersonas = Persona::count();
        $conTutor = Persona::whereNotNull('pastor_id')->count();
        $sinTutor = Persona::whereNull('pastor_id')->count();
        $tutoresActivos = Persona::whereHas('discipulos')->count();

        $topTutores = Persona::withCount('discipulos')
            ->having('discipulos_count', '>', 0)
            ->orderByDesc('discipulos_count')
            ->limit(10)
            ->get(['id', 'nombres', 'apellidos', 'cargo']);

        $sinTutorList = Persona::whereNull('pastor_id')
            ->orderBy('nombres')
            ->get(['id', 'nombres', 'apellidos', 'cargo']);

        return Inertia::render('Gestor/Tutoriado/Dashboard', [
            'stats' => [
                'totalPersonas' => $totalPersonas,
                'conTutor' => $conTutor,
                'sinTutor' => $sinTutor,
                'tutoresActivos' => $tutoresActivos,
            ],
            'topTutores' => $topTutores,
            'sinTutorList' => $sinTutorList,
        ]);
    }
}
