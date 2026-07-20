<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\SiteSetting;
use Spatie\Permission\Models\Permission;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user() ? array_merge(
                    $request->user()->load('roles')->toArray(),
                    ['permissions' => $this->resolveSharedPermissions($request->user())]
                ) : null,
            ],
            'locale' => app()->getLocale(),
            'availableLocales' => ['es', 'en'],
            'site_settings' => SiteSetting::cached(),
        ]);
    }

    /**
     * Resolve the permission list shared with the frontend.
     *
     * Superadmin is granted access via Gate::before (no explicit permission
     * assignments on the role), so `getAllPermissions()` returns an empty
     * array for it. The frontend, however, uses the shared `permissions` array
     * to gate UI affordances (e.g. `permissions.includes('gestionar_cargos')`).
     * To make those gates work for superadmin without changing the backend
     * Gate::before architecture, we share the full permission catalog when the
     * user holds the 'superadmin' role.
     *
     * @return array<int, string>
     */
    private function resolveSharedPermissions($user): array
    {
        if ($user->hasRole('superadmin')) {
            return Permission::all()->pluck('name')->toArray();
        }

        return $user->getAllPermissions()->pluck('name')->toArray();
    }
}
