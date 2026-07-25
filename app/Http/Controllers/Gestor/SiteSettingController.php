<?php

namespace App\Http\Controllers\Gestor;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
            'whatsapp_number' => 'nullable|string|max:50',
            'contact_subjects' => 'nullable|json',
            'social_instagram' => 'nullable|url|max:255',
            'social_facebook' => 'nullable|url|max:255',
            'social_youtube' => 'nullable|url|max:255',
            'social_tiktok' => 'nullable|url|max:255',
            'social_whatsapp' => 'nullable|url|max:255',
            'schedule_sunday' => 'required|string|max:255',
            'schedule_wednesday' => 'required|string|max:255',
            'schedule_friday' => 'required|string|max:255',
            'teaching_video_url' => 'nullable|url|max:500',
            'home_prayer' => 'nullable|string|max:1000',
            'home_prayer_ref' => 'nullable|string|max:255',
            'eclesiastical_roles' => 'nullable|string|max:1000',
            'map_embed_url' => 'nullable|string|max:2000',
            'pastores_imagen_1' => 'nullable|image|mimes:jpeg,jpg|dimensions:width=719,height=1280|max:2048',
            'pastores_imagen_2' => 'nullable|image|mimes:jpeg,jpg|dimensions:width=719,height=1280|max:2048',
            'carusel_imagen_1' => 'nullable|image|mimes:jpeg,jpg|dimensions:width=3840,height=2160|max:5120',
            'carusel_imagen_2' => 'nullable|image|mimes:jpeg,jpg|dimensions:width=3840,height=2160|max:5120',
            'carusel_imagen_3' => 'nullable|image|mimes:jpeg,jpg|dimensions:width=3840,height=2160|max:5120',
        ]);

        // If user pasted the full iframe HTML, extract just the src URL
        $mapUrl = $validated['map_embed_url'] ?? null;
        if ($mapUrl && str_contains($mapUrl, '<iframe')) {
            preg_match('/src="([^"]+)"/', $mapUrl, $matches);
            $mapUrl = $matches[1] ?? $mapUrl;
            $validated['map_embed_url'] = $mapUrl;
        }

        // Handle pastor images upload
        foreach (['pastores_imagen_1', 'pastores_imagen_2'] as $field) {
            if ($request->hasFile($field)) {
                $file = $request->file($field);
                // Store in public/images/pastores/ overwriting existing
                $filename = $field === 'pastores_imagen_1' ? 'pastor1.jpeg' : 'pastor2.jpeg';
                $file->move(public_path('images/pastores'), $filename);
                SiteSetting::set('pastores.' . ($field === 'pastores_imagen_1' ? 'imagen_1' : 'imagen_2'), 'images/pastores/' . $filename);
            }
        }

        // Handle carousel images upload
        foreach (['carusel_imagen_1', 'carusel_imagen_2', 'carusel_imagen_3'] as $field) {
            if ($request->hasFile($field)) {
                $file = $request->file($field);
                $num = substr($field, -1); // 1, 2, or 3
                $filename = 'carusel_' . $num . '.jpg';
                $file->move(public_path('images/carusel'), $filename);
                SiteSetting::set('carusel.imagen_' . $num, 'images/carusel/' . $filename);
            }
        }

        $map = [
            'church_name' => 'church.name',
            'church_address' => 'church.address',
            'church_phone' => 'church.phone',
            'church_email' => 'church.email',
            'whatsapp_number' => 'whatsapp.number',
            'social_instagram' => 'social.instagram',
            'social_facebook' => 'social.facebook',
            'social_youtube' => 'social.youtube',
            'social_tiktok' => 'social.tiktok',
            'social_whatsapp' => 'social.whatsapp',
            'schedule_sunday' => 'schedule.sunday',
            'schedule_wednesday' => 'schedule.wednesday',
            'schedule_friday' => 'schedule.friday',
            'teaching_video_url' => 'teaching.video_url',
            'home_prayer' => 'home.prayer',
            'home_prayer_ref' => 'home.prayer_ref',
            'eclesiastical_roles' => 'eclesiastical_roles',
            'map_embed_url' => 'map.embed_url',
        ];

        foreach ($map as $field => $key) {
            if ($request->has($field)) {
                SiteSetting::set($key, $validated[$field] ?? null);
            }
        }

        if ($request->has('contact_subjects')) {
            SiteSetting::set('contact_subjects', $request->input('contact_subjects'));
        }

        if ($request->has('eclesiastical_roles')) {
            $roles = array_filter(
                array_map('trim', explode("\n", $request->input('eclesiastical_roles', ''))),
                fn($line) => $line !== ''
            );

            $existing = \App\Models\CargosMentores::pluck('cargo')->all();

            foreach ($roles as $rol) {
                if (!in_array($rol, $existing)) {
                    \App\Models\CargosMentores::create(['cargo' => $rol]);
                }
            }

            \App\Models\CargosMentores::whereNotIn('cargo', $roles)->delete();
        }

        return redirect()->route('gestor.settings.edit')
            ->with('success', 'Configuración actualizada correctamente.');
    }
}
