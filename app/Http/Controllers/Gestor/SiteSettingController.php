<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingController extends Controller
{
    public function edit(): Response
    {
        $settings = SiteSetting::cached();

        return Inertia::render('Gestor/SiteSettings/Edit', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'church_name' => 'required|string|max:255',
            'church_address' => 'required|string|max:255',
            'church_phone' => 'required|string|max:50',
            'church_email' => 'required|email|max:255',
            'social_instagram' => 'nullable|url|max:255',
            'social_facebook' => 'nullable|url|max:255',
            'social_youtube' => 'nullable|url|max:255',
            'schedule_sunday' => 'required|string|max:255',
            'schedule_wednesday' => 'required|string|max:255',
            'schedule_friday' => 'required|string|max:255',
        ]);

        $map = [
            'church_name' => 'church.name',
            'church_address' => 'church.address',
            'church_phone' => 'church.phone',
            'church_email' => 'church.email',
            'social_instagram' => 'social.instagram',
            'social_facebook' => 'social.facebook',
            'social_youtube' => 'social.youtube',
            'schedule_sunday' => 'schedule.sunday',
            'schedule_wednesday' => 'schedule.wednesday',
            'schedule_friday' => 'schedule.friday',
        ];

        foreach ($map as $field => $key) {
            if ($request->has($field)) {
                SiteSetting::set($key, $validated[$field] ?? null);
            }
        }

        return redirect()->route('gestor.settings.edit')
            ->with('success', 'Configuración actualizada correctamente.');
    }
}
