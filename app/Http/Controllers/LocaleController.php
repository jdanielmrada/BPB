<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LocaleController extends Controller
{
    /**
     * Switch the application locale and persist it in a cookie.
     */
    public function switch(Request $request, string $locale): RedirectResponse
    {
        if (! in_array($locale, ['es', 'en'], true)) {
            $locale = config('app.locale');
        }

        app()->setLocale($locale);

        return redirect()
            ->back()
            ->withCookie(cookie()->forever('bpb_locale', $locale));
    }
}
