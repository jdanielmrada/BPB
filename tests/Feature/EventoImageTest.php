<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Integration tests for the Evento image upload + replace + validation paths.
 *
 * Uses Storage::fake('public') so no real disk writes happen during tests. The
 * controller stores images via $request->file('image')->store('events', 'public')
 * which writes to a hashed path under storage/app/public/events/.
 */
class EventoImageTest extends TestCase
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

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name_es' => 'Con Imagen',
            'name_en' => 'With Image',
            'slug' => 'con-imagen-' . uniqid(),
            'category' => 'conference',
            'starts_at' => '2026-08-15 09:00',
            'ends_at' => '2026-08-15 18:00',
            'location' => 'Templo',
        ], $overrides);
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_uploads_image(): void
    {
        $image = UploadedFile::fake()->image('event.jpg', 800, 600);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/eventos', $this->validPayload([
                'image' => $image,
            ]));

        $response->assertRedirect(route('gestor.eventos.index'));

        $event = Event::where('name_es', 'Con Imagen')->firstOrFail();
        $this->assertNotNull($event->image_path, 'image_path MUST be set after upload.');
        $this->assertStringStartsWith('events/', $event->image_path);

        Storage::disk('public')->assertExists($event->image_path);
    }

    public function test_store_accepts_event_without_image(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/eventos', $this->validPayload([
                'name_es' => 'Sin Imagen',
                'name_en' => 'No Image',
            ]));

        $response->assertRedirect(route('gestor.eventos.index'));

        $event = Event::where('name_es', 'Sin Imagen')->firstOrFail();
        $this->assertNull($event->image_path);
    }

    public function test_store_rejects_invalid_image(): void
    {
        $pdf = UploadedFile::fake()->create('doc.pdf', 100);

        $response = $this->actingAs($this->adminUser())
            ->from('/gestor/eventos/create')
            ->post('/gestor/eventos', $this->validPayload([
                'image' => $pdf,
            ]));

        $response->assertRedirect('/gestor/eventos/create');
        $response->assertSessionHasErrors('image');
        $this->assertDatabaseMissing('events', ['name_es' => 'Con Imagen']);
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_replaces_image(): void
    {
        // Pre-existing event with an old image already on the fake disk.
        Storage::disk('public')->put('events/old.jpg', 'old-content');
        $event = Event::create([
            'slug' => 'con-imagen-vieja-' . uniqid(),
            'name_es' => 'Con Imagen Vieja',
            'name_en' => 'With Old Image',
            'category' => 'conference',
            'starts_at' => '2026-08-15 09:00:00',
            'ends_at' => '2026-08-15 18:00:00',
            'location' => 'Templo',
            'image_path' => 'events/old.jpg',
        ]);

        $newImage = UploadedFile::fake()->image('new.jpg', 800, 600);

        $response = $this->actingAs($this->adminUser())
            ->put("/gestor/eventos/{$event->id}", array_merge(
                [
                    'name_es' => $event->name_es,
                    'name_en' => $event->name_en,
                    'slug' => $event->slug,
                    'category' => $event->category,
                    'starts_at' => $event->starts_at->format('Y-m-d H:i'),
                    'ends_at' => $event->ends_at?->format('Y-m-d H:i'),
                    'location' => $event->location,
                    'image' => $newImage,
                ]
            ));

        $response->assertRedirect(route('gestor.eventos.index'));

        $fresh = $event->fresh();
        $this->assertNotNull($fresh->image_path);
        $this->assertNotSame('events/old.jpg', $fresh->image_path, 'image_path MUST change.');

        // Old file deleted, new file present.
        Storage::disk('public')->assertMissing('events/old.jpg');
        Storage::disk('public')->assertExists($fresh->image_path);
    }
}
