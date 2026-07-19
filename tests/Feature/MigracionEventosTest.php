<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Ministerio;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Work Unit 1 schema verification: Migrations & Models for the
 * modulo-eventos change.
 *
 * Covers:
 *  - events table gains deleted_at column (soft deletes)
 *  - event_ministerio pivot exists with the expected columns and FKs
 *  - unique constraint on (event_id, ministerio_id)
 *  - cascade delete behavior on both event and ministerio sides
 *  - model relationships resolve (Event<->Ministerio BelongsToMany)
 */
class MigracionEventosTest extends TestCase
{
    use RefreshDatabase;

    // =========================================================
    //  Schema — events (alteration)
    // =========================================================

    public function test_events_has_deleted_at_column(): void
    {
        $this->assertTrue(
            Schema::hasColumn('events', 'deleted_at'),
            'events table MUST gain a deleted_at column after migrations run.'
        );
    }

    public function test_event_can_be_soft_deleted_and_restored(): void
    {
        $event = $this->makeEvent();

        $this->assertNull($event->deleted_at);

        $event->delete();
        $this->assertNotNull($event->fresh()->deleted_at, 'Soft delete MUST set deleted_at.');
        $this->assertNull(
            Event::query()->find($event->id),
            'Default queries MUST hide soft-deleted rows.'
        );
        $this->assertNotNull(
            Event::withTrashed()->find($event->id),
            'withTrashed MUST expose soft-deleted rows.'
        );

        $event->restore();
        $this->assertNull(
            $event->fresh()->deleted_at,
            'restore() MUST clear deleted_at.'
        );
        $this->assertNotNull(
            Event::query()->find($event->id),
            'Restored event MUST reappear in default queries.'
        );
    }

    // =========================================================
    //  Schema — event_ministerio (pivot)
    // =========================================================

    public function test_event_ministerio_table_exists(): void
    {
        $this->assertTrue(
            Schema::hasTable('event_ministerio'),
            'event_ministerio pivot MUST exist after migrations run.'
        );
    }

    public function test_event_ministerio_has_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumn('event_ministerio', 'id'));
        $this->assertTrue(Schema::hasColumn('event_ministerio', 'event_id'));
        $this->assertTrue(Schema::hasColumn('event_ministerio', 'ministerio_id'));
        $this->assertTrue(Schema::hasColumn('event_ministerio', 'created_at'));
        $this->assertTrue(Schema::hasColumn('event_ministerio', 'updated_at'));
    }

    public function test_event_ministerio_unique_constraint_enforced(): void
    {
        $event = $this->makeEvent();
        $ministerio = $this->makeMinisterio();

        $event->ministerios()->attach($ministerio->id);

        // Same (event, ministerio) pair MUST fail at the DB layer.
        $this->expectException(QueryException::class);
        $event->ministerios()->attach($ministerio->id);
    }

    public function test_event_ministerio_cascade_deletes_with_event(): void
    {
        $event = $this->makeEvent();
        $ministerio = $this->makeMinisterio();
        $event->ministerios()->attach($ministerio->id);

        // Soft delete keeps the row, so we forceDelete() to assert the
        // FK cascade clause on the schema.
        $event->forceDelete();

        $this->assertSame(0, DB::table('event_ministerio')->count());
    }

    public function test_event_ministerio_cascade_deletes_with_ministerio(): void
    {
        $event = $this->makeEvent();
        $ministerio = $this->makeMinisterio();
        $event->ministerios()->attach($ministerio->id);

        $ministerio->delete();

        $this->assertSame(0, DB::table('event_ministerio')->count());
    }

    // =========================================================
    //  Model — relationships
    // =========================================================

    public function test_event_ministerios_relationship_resolves(): void
    {
        $event = $this->makeEvent();
        $m1 = $this->makeMinisterio('Alabanza');
        $m2 = $this->makeMinisterio('Jóvenes');

        $event->ministerios()->attach([$m1->id, $m2->id]);

        $this->assertCount(2, $event->fresh()->ministerios);
        $this->assertSame(
            [$m1->id, $m2->id],
            $event->fresh()->ministerios->pluck('id')->all()
        );
    }

    public function test_ministerio_eventos_relationship_resolves(): void
    {
        $ministerio = $this->makeMinisterio();
        $e1 = $this->makeEvent('evt-1');
        $e2 = $this->makeEvent('evt-2');

        $ministerio->eventos()->attach([$e1->id, $e2->id]);

        $this->assertCount(2, $ministerio->fresh()->eventos);
        $this->assertSame(
            [$e1->id, $e2->id],
            $ministerio->fresh()->eventos->pluck('id')->all()
        );
    }

    public function test_event_sync_replaces_pivot_set(): void
    {
        $event = $this->makeEvent();
        $m1 = $this->makeMinisterio('A');
        $m2 = $this->makeMinisterio('B');
        $m3 = $this->makeMinisterio('C');

        $event->ministerios()->sync([$m1->id, $m2->id]);
        $this->assertCount(2, $event->fresh()->ministerios);

        // sync() with a new set MUST drop entries not in the new set.
        $event->ministerios()->sync([$m2->id, $m3->id]);
        $this->assertCount(2, $event->fresh()->ministerios);
        $this->assertSame(
            [$m2->id, $m3->id],
            $event->fresh()->ministerios->pluck('id')->sort()->values()->all()
        );
    }

    // =========================================================
    //  Helpers
    // =========================================================

    private function makeEvent(string $slug = 'evento-test'): Event
    {
        return Event::create([
            'slug' => $slug,
            'name_es' => 'Evento de prueba',
            'name_en' => 'Test event',
            'category' => 'conference',
            'starts_at' => '2026-08-01 10:00:00',
            'ends_at' => '2026-08-01 12:00:00',
            'location' => 'Templo principal',
        ]);
    }

    private function makeMinisterio(string $nombre = 'Ministerio Test'): Ministerio
    {
        return Ministerio::create([
            'nombre' => $nombre,
        ]);
    }
}
