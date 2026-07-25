<?php

namespace App\Http\Controllers;

use App\Models\AfiCourse;
use App\Models\AfiLevel;
use App\Models\AfiStudent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AfiController extends Controller
{
    public function index(): Response
    {
        $levels = AfiLevel::with('courses')
            ->orderBy('order')
            ->get();

        // Premium students first (always 3), then remaining featured
        $premiumStudents = AfiStudent::with(['level', 'persona'])
            ->where('is_premium', true)
            ->inRandomOrder()
            ->limit(3)
            ->get();

        $remainingCount = max(0, 6 - $premiumStudents->count());
        $featuredStudents = AfiStudent::with(['level', 'persona'])
            ->where('is_featured', true)
            ->where('is_premium', false)
            ->inRandomOrder()
            ->limit($remainingCount)
            ->get();

        $allStudents = $premiumStudents->concat($featuredStudents);

        $featuredCourses = AfiCourse::with(['level', 'requiereNivel'])
            ->latest()
            ->limit(6)
            ->get();

        return Inertia::render('Afi/Index', [
            'levels' => $levels,
            'featuredStudents' => $allStudents->values(),
            'featuredCourses' => $featuredCourses,
        ]);
    }

    public function courses(Request $request): Response
    {
        $query = AfiCourse::with(['level', 'requiereNivel'])->latest();

        if ($levelId = $request->integer('level')) {
            $query->where('afi_level_id', $levelId);
        }

        if ($q = $request->query('q')) {
            $query->where(function ($qBuilder) use ($q) {
                $qBuilder->where('name_es', 'like', "%{$q}%")
                    ->orWhere('name_en', 'like', "%{$q}%");
            });
        }

        $courses = $query->paginate(9)->withQueryString();
        $levels = AfiLevel::orderBy('order')->get();

        return Inertia::render('Afi/Courses', [
            'courses' => $courses,
            'levels' => $levels,
            'filters' => $request->only(['level', 'q']),
        ]);
    }

    public function level(AfiLevel $level): Response
    {
        $level->load(['courses.requiereNivel']);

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
