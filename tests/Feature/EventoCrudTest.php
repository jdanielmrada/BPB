<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Ministerio;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Integration tests for the Eventos CRUD under /gestor/eventos.
 *
 * Mirrors the patterns from MinisterioCrudTest and CursoCrudTest:
 *   - RefreshDatabase + seed RolesAndPermissionsSeeder in setUp.
 *   - actingAs(adminUser()) for all happy-path tests.
 *   - Inertia assertions check the component name and the data shape
 *     the React view consumes (eventos.data, ministerios_count, etc.).
 *   - Storage::fake('public') for image upload paths so we never touch disk.
 */
class EventoCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        Storage::fake('public');
    }

    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    private function profesorUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('profesor');
        return $user;
    }

    private function makeMinisterio(string $nombre = 'Ministerio Test'): Ministerio
    {
        return Ministerio::create(['nombre' => $nombre]);
    }

    private function makeEvent(array $attrs = []): Event
    {
        return Event::create(array_merge([
            'slug' => 'evento-' . uniqid(),
            'name_es' => 'Evento de prueba',
            'name_en' => 'Test event',
            'category' => 'conference',
            'starts_at' => '2026-08-15 09:00:00',
            'ends_at' => '2026-08-15 18:00:00',
            'location' => 'Templo principal',
        ], $attrs));
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name_es' => 'Retiro Juvenil',
            'name_en' => 'Youth Retreat',
            'slug' => 'retiro-juvenil-' . uniqid(),
            'category' => 'youth',
            'starts_at' => '2026-08-15 09:00',
            'ends_at' => '2026-08-15 18:00',
            'location' => 'Campamento Emanuel',
        ], $overrides);
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_eventos(): void
    {
        $this->makeEvent(['name_es' => 'A', 'name_en' => 'A']);
        $this->makeEvent(['name_es' => 'B', 'name_en' => 'B']);
        $this->makeEvent(['name_es' => 'C', 'name_en' => 'C']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/eventos');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Eventos/Index')
                ->has('eventos.data', 3)
                ->where('eventos.data.0.ministerios_count', 0)
                ->etc()
        );
    }

    public function test_index_shows_soft_deleted_events_when_cancelled_filter(): void
    {
        $active = $this->makeEvent(['name_es' => 'Activo', 'name_en' => 'Active']);
        $cancelled = $this->makeEvent(['name_es' => 'Cancelado', 'name_en' => 'Cancelled']);
        $cancelled->delete();

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/eventos?status=cancelled');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('eventos.data', 1)
                ->where('eventos.data.0.id', $cancelled->id)
                ->where('filters.status', 'cancelled')
                ->etc()
        );

        // Active event MUST remain visible by default and MUST NOT appear
        // in the cancelled-only filtered result.
        $this->assertNull($active->fresh()->deleted_at);
    }

    public function test_index_excludes_soft_deleted_by_default(): void
    {
        $this->makeEvent(['name_es' => 'Activo', 'name_en' => 'Active']);
        $cancelled = $this->makeEvent(['name_es' => 'Cancelado', 'name_en' => 'Cancelled']);
        $cancelled->delete();

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/eventos');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('eventos.data', 1)
                ->where('eventos.data.0.name_es', 'Activo')
                ->etc()
        );
    }

    public function test_index_filters_by_category(): void
    {
        $this->makeEvent(['name_es' => 'Conf', 'name_en' => 'Conf', 'category' => 'conference']);
        $this->makeEvent(['name_es' => 'Youth', 'name_en' => 'Youth', 'category' => 'youth']);
        $this->makeEvent(['name_es' => 'Worship', 'name_en' => 'Worship', 'category' => 'worship']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/eventos?category=conference');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->has('eventos.data', 1)
                ->where('eventos.data.0.category', 'conference')
                ->where('eventos.data.0.name_es', 'Conf')
                ->etc()
        );
    }

    public function test_index_403_without_ver_eventos(): void
    {
        // profesor has ver_eventos, so we need a user with NO perms at all.
        // Use a freshly created user without any role assignment.
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->get('/gestor/eventos');

        $response->assertForbidden();
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_creates_event(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/eventos', $this->validPayload([
                'name_es' => 'Retiro Juvenil',
                'name_en' => 'Youth Retreat',
            ]));

        $response->assertRedirect(route('gestor.eventos.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('events', [
            'name_es' => 'Retiro Juvenil',
            'name_en' => 'Youth Retreat',
            'category' => 'youth',
            'location' => 'Campamento Emanuel',
        ]);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/eventos/create')
            ->post('/gestor/eventos', [
                'name_es' => '',
                'name_en' => '',
                'category' => '',
                'starts_at' => '',
                'location' => '',
            ]);

        $response->assertRedirect('/gestor/eventos/create');
        $response->assertSessionHasErrors(['name_es', 'category', 'starts_at', 'location']);
        $this->assertDatabaseCount('events', 0);
    }

    public function test_store_validates_ends_at_after_starts_at(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/eventos/create')
            ->post('/gestor/eventos', $this->validPayload([
                'starts_at' => '2026-08-15 09:00',
                'ends_at' => '2026-08-14 18:00', // before starts_at
            ]));

        $response->assertRedirect('/gestor/eventos/create');
        $response->assertSessionHasErrors('ends_at');
        $this->assertDatabaseCount('events', 0);
    }

    public function test_store_403_without_crear_eventos(): void
    {
        $response = $this->actingAs($this->profesorUser())
            ->post('/gestor/eventos', $this->validPayload());

        $response->assertForbidden();
        $this->assertDatabaseCount('events', 0);
    }

    // =========================================================
    //  Show
    // =========================================================

    public function test_show_returns_event_with_ministerios(): void
    {
        $event = $this->makeEvent(['name_es' => 'Mostrar', 'name_en' => 'Show']);
        $m1 = $this->makeMinisterio('Alabanza');
        $m2 = $this->makeMinisterio('Jóvenes');
        $event->ministerios()->attach([$m1->id, $m2->id]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/eventos/{$event->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Eventos/Show')
                ->where('evento.id', $event->id)
                ->where('evento.name_es', 'Mostrar')
                ->has('evento.ministerios', 2)
                ->etc()
        );
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_event_fields(): void
    {
        $event = $this->makeEvent([
            'name_es' => 'Original',
            'name_en' => 'Original EN',
            'location' => 'Original place',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/eventos/{$event->id}", [
                'name_es' => 'Actualizado',
                'name_en' => 'Updated EN',
                'slug' => $event->slug,
                'category' => 'retreat',
                'starts_at' => '2026-09-01 10:00',
                'ends_at' => '2026-09-01 16:00',
                'location' => 'Nueva ubicación',
            ]);

        $response->assertRedirect(route('gestor.eventos.index'));

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'name_es' => 'Actualizado',
            'name_en' => 'Updated EN',
            'category' => 'retreat',
            'location' => 'Nueva ubicación',
        ]);
    }

    // =========================================================
    //  Destroy / Restore
    // =========================================================

    public function test_destroy_soft_deletes_event(): void
    {
        $event = $this->makeEvent(['name_es' => 'Borrable', 'name_en' => 'Deletable']);

        $this->actingAs($this->adminUser())
            ->delete("/gestor/eventos/{$event->id}")
            ->assertRedirect(route('gestor.eventos.index'));

        $this->assertSoftDeleted('events', ['id' => $event->id]);
    }

    public function test_restore_recovers_soft_deleted_event(): void
    {
        $event = $this->makeEvent(['name_es' => 'Restaurable', 'name_en' => 'Restorable']);
        $event->delete();
        $this->assertSoftDeleted('events', ['id' => $event->id]);

        $this->actingAs($this->adminUser())
            ->patch("/gestor/eventos/{$event->id}/restore")
            ->assertRedirect(route('gestor.eventos.index'));

        $this->assertNotSoftDeleted('events', ['id' => $event->id]);
    }

    public function test_destroy_403_without_eliminar_eventos(): void
    {
        $event = $this->makeEvent(['name_es' => 'Protegido', 'name_en' => 'Protected']);

        $response = $this->actingAs($this->profesorUser())
            ->delete("/gestor/eventos/{$event->id}");

        $response->assertForbidden();
        $this->assertDatabaseHas('events', ['id' => $event->id, 'deleted_at' => null]);
    }
}
