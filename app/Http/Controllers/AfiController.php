<?php

namespace App\Http\Controllers;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use Inertia\Inertia;
use Inertia\Response;

class AfiController extends Controller
{
    public function index(): Response
    {
        $levels = AfiLevel::with('courses')
            ->orderBy('order')
            ->get();

        $featuredStudents = AfiStudent::with(['level', 'persona'])
            ->where('is_featured', true)
            ->inRandomOrder()
            ->limit(6)
            ->get();

        return Inertia::render('Afi/Index', [
            'levels' => $levels,
            'featuredStudents' => $featuredStudents,
        ]);
    }

    public function level(AfiLevel $level): Response
    {
        $level->load('courses');

        $otherLevels = AfiLevel::withCount('courses')
            ->where('id', '!=', $level->id)
            ->orderBy('order')
            ->get();

        return Inertia::render('Afi/Level', [
            'level' => $level,
            'otherLevels' => $otherLevels,
        ]);
    }

    public function students(): Response
    {
        $students = AfiStudent::with(['level', 'persona'])
            ->where('is_featured', true)
            ->orderByDesc('joined_at')
            ->get();

        $levels = AfiLevel::orderBy('order')->get();

        return Inertia::render('Afi/Students', [
            'students' => $students,
            'levels' => $levels,
        ]);
    }
}
