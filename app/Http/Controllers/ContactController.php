<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function index(): Response
    {
        $whatsapp = SiteSetting::get('whatsapp.number');
        $subjects = json_decode(SiteSetting::get('contact_subjects', '[]'), true) ?: [];

        return Inertia::render('Contact', [
            'whatsapp' => $whatsapp,
            'subjects' => $subjects,
        ]);
    }
}
