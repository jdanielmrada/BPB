<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Ministerio;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Integration tests for the Evento <-> Ministerio pivot (event_ministerio)
 * under /gestor/eventos.
 *
 * Mirrors EventoCrudTest setup: RefreshDatabase + seed + Storage fake. The
 * focus here is the sync() semantics on create and update — the controller
 * uses BelongsToMany::sync() which drops entries not in the new set.
 */
class EventoMinisterioTest extends TestCase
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

    private function makeMinisterio(string $nombre): Ministerio
    {
        return Ministerio::create(['nombre' => $nombre]);
    }

    private function makeEvent(array $attrs = []): Event
    {
        return Event::create(array_merge([
            'slug' => 'evento-' . uniqid(),
            'name_es' => 'Evento',
            'name_en' => 'Event',
            'category' => 'conference',
            'starts_at' => '2026-08-15 09:00:00',
            'ends_at' => '2026-08-15 18:00:00',
            'location' => 'Templo',
        ], $attrs));
    }

    // =========================================================
    //  Store + sync
    // =========================================================

    public function test_store_syncs_ministerios(): void
    {
        $m3 = $this->makeMinisterio('Alabanza');
        $m7 = $this->makeMinisterio('Jóvenes');

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/eventos', [
                'name_es' => 'Retiro',
                'name_en' => 'Retreat',
                'slug' => 'retiro-' . uniqid(),
                'category' => 'youth',
                'starts_at' => '2026-08-15 09:00',
                'ends_at' => '2026-08-15 18:00',
                'location' => 'Campamento',
                'ministerios' => [$m3->id, $m7->id],
            ]);

        $response->assertRedirect(route('gestor.eventos.index'));

        $event = Event::where('name_es', 'Retiro')->firstOrFail();
        $this->assertDatabaseHas('event_ministerio', [
            'event_id' => $event->id,
            'ministerio_id' => $m3->id,
        ]);
        $this->assertDatabaseHas('event_ministerio', [
            'event_id' => $event->id,
            'ministerio_id' => $m7->id,
        ]);
        $this->assertSame(2, $event->ministerios()->count());
    }

    public function test_store_accepts_empty_ministerios(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/eventos', [
                'name_es' => 'Sin Ministerios',
                'name_en' => 'No Ministerios',
                'slug' => 'sin-ministerios-' . uniqid(),
                'category' => 'conference',
                'starts_at' => '2026-08-15 09:00',
                'ends_at' => '2026-08-15 18:00',
                'location' => 'Templo',
                // ministerios omitted
            ]);

        $response->assertRedirect(route('gestor.eventos.index'));

        $event = Event::where('name_es', 'Sin Ministerios')->firstOrFail();
        $this->assertSame(0, $event->ministerios()->count());
    }

    // =========================================================
    //  Update + sync
    // =========================================================

    public function test_update_syncs_ministerios(): void
    {
        $m3 = $this->makeMinisterio('Alabanza');
        $m7 = $this->makeMinisterio('Jóvenes');
        $m9 = $this->makeMinisterio('Intercesión');

        $event = $this->makeEvent();
        $event->ministerios()->attach([$m3->id, $m7->id]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/eventos/{$event->id}", [
                'name_es' => $event->name_es,
                'name_en' => $event->name_en,
                'slug' => $event->slug,
                'category' => $event->category,
                'starts_at' => $event->starts_at->format('Y-m-d H:i'),
                'ends_at' => $event->ends_at?->format('Y-m-d H:i'),
                'location' => $event->location,
                // Adds m9, removes m7
                'ministerios' => [$m3->id, $m9->id],
            ])
            ->assertRedirect(route('gestor.eventos.index'));

        $fresh = $event->fresh();
        $ids = $fresh->ministerios->pluck('id')->sort()->values()->all();

        $this->assertSame([$m3->id, $m9->id], $ids);
        $this->assertDatabaseMissing('event_ministerio', [
            'event_id' => $event->id,
            'ministerio_id' => $m7->id,
        ]);
    }

    public function test_update_clears_ministerios(): void
    {
        $m3 = $this->makeMinisterio('Alabanza');
        $event = $this->makeEvent();
        $event->ministerios()->attach([$m3->id]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/eventos/{$event->id}", [
                'name_es' => $event->name_es,
                'name_en' => $event->name_en,
                'slug' => $event->slug,
                'category' => $event->category,
                'starts_at' => $event->starts_at->format('Y-m-d H:i'),
                'ends_at' => $event->ends_at?->format('Y-m-d H:i'),
                'location' => $event->location,
                'ministerios' => [],
            ])
            ->assertRedirect(route('gestor.eventos.index'));

        $this->assertSame(0, $event->fresh()->ministerios()->count());
        $this->assertDatabaseMissing('event_ministerio', ['event_id' => $event->id]);
    }

    // =========================================================
    //  Show loads ministerios
    // =========================================================

    public function test_show_loads_ministerios(): void
    {
        $m1 = $this->makeMinisterio('Alabanza');
        $m2 = $this->makeMinisterio('Jóvenes');
        $event = $this->makeEvent(['name_es' => 'Mostrar', 'name_en' => 'Show']);
        $event->ministerios()->attach([$m1->id, $m2->id]);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/eventos/{$event->id}");

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Eventos/Show')
                ->where('evento.id', $event->id)
                ->has('evento.ministerios', 2)
                ->where('evento.ministerios.0.nombre', 'Alabanza')
                ->where('evento.ministerios.1.nombre', 'Jóvenes')
                ->etc()
        );
    }
}
