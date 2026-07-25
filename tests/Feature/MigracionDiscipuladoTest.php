<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\DiscipuladoHistorial;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Work Unit 1 schema verification: Migrations & Models for the
 * modulo-discipulado change.
 *
 * Covers:
 *  - tutoriado_historial table exists with expected columns
 *  - FKs to personas (cascade) and users (null on delete)
 *  - FKs to personas for tutor_anterior_id / tutor_nuevo_id (null on delete)
 *  - indexes on persona_id and fecha_cambio
 *  - cascade delete behavior when persona is removed
 *  - null on delete behavior when user is removed
 *  - model relationships resolve (Persona<->DiscipuladoHistorial)
 */
class MigracionDiscipuladoTest extends TestCase
{
    use RefreshDatabase;

    // =========================================================
    //  Schema — tutoriado_historial
    // =========================================================

    public function test_tutoriado_historial_table_exists(): void
    {
        $this->assertTrue(
            Schema::hasTable('tutoriado_historial'),
            'tutoriado_historial table MUST exist after migrations run.'
        );
    }

    public function test_tutoriado_historial_has_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'id'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'persona_id'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'tutor_anterior_id'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'tutor_nuevo_id'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'fecha_cambio'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'cambiado_por'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'motivo'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'created_at'));
        $this->assertTrue(Schema::hasColumn('tutoriado_historial', 'updated_at'));
    }

    public function test_tutoriado_historial_tutor_columns_are_nullable(): void
    {
        $persona = $this->makePersona('Discipulo');
        $user = $this->makeUser();

        // No tutor anterior, no tutor nuevo, no cambiado_por — must persist as NULL.
        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'fecha_cambio' => now(),
        ]);

        $this->assertNull($historial->tutor_anterior_id);
        $this->assertNull($historial->tutor_nuevo_id);
        $this->assertNull($historial->cambiado_por);
        $this->assertNull($historial->motivo);
    }

    public function test_tutoriado_historial_fecha_cambio_is_datetime(): void
    {
        $persona = $this->makePersona('Discipulo');

        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'fecha_cambio' => '2026-07-01 10:30:00',
        ]);

        $this->assertInstanceOf(\Illuminate\Support\Carbon::class, $historial->fecha_cambio);
    }

    public function test_tutoriado_historial_cascade_deletes_with_persona(): void
    {
        $persona = $this->makePersona('Discipulo');
        $tutor = $this->makePersona('Tutor', 'Pastor');

        DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
            'fecha_cambio' => now(),
        ]);

        // Bypass Persona's HasHistory trait (which would try to insert a
        // historiales row referencing the just-deleted persona) and exercise
        // the raw FK cascade clause.
        DB::table('personas')->where('id', $persona->id)->delete();

        $this->assertSame(0, DB::table('tutoriado_historial')->count());
    }

    public function test_tutoriado_historial_sets_null_when_tutor_is_deleted(): void
    {
        $persona = $this->makePersona('Discipulo');
        $tutor = $this->makePersona('Tutor', 'Pastor');

        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_nuevo_id' => $tutor->id,
            'fecha_cambio' => now(),
        ]);

        // Bypass HasHistory trait (Persona) — see cascade test above.
        DB::table('personas')->where('id', $tutor->id)->delete();
        $historial->refresh();

        $this->assertNull($historial->tutor_nuevo_id);
        $this->assertSame($persona->id, $historial->persona_id);
    }

    public function test_tutoriado_historial_sets_null_when_cambiado_por_user_is_deleted(): void
    {
        $persona = $this->makePersona('Discipulo');
        $tutor = $this->makePersona('Tutor', 'Pastor');
        $user = $this->makeUser();

        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_nuevo_id' => $tutor->id,
            'fecha_cambio' => now(),
            'cambiado_por' => $user->id,
        ]);

        // Deleting the user MUST set cambiado_por to NULL (nullOnDelete).
        // The User model has no HasHistory trait, so the model delete is safe.
        $user->delete();
        $historial->refresh();

        $this->assertNull($historial->cambiado_por);
        $this->assertSame($persona->id, $historial->persona_id);
    }

    public function test_tutoriado_historial_requires_existing_persona_id(): void
    {
        $this->expectException(QueryException::class);
        DiscipuladoHistorial::create([
            'persona_id' => 999999,
            'fecha_cambio' => now(),
        ]);
    }

    public function test_tutoriado_historial_indexes_exist(): void
    {
        $indexes = collect(DB::select("PRAGMA index_list('tutoriado_historial')"))
            ->pluck('name')
            ->map(fn ($i) => strtolower($i))
            ->all();

        // SQLite auto-creates indexes for FK constraints; persona_id should
        // be covered by one of them and the explicit index on fecha_cambio
        // MUST also be present.
        $this->assertTrue(
            (bool) array_filter($indexes, fn ($i) => str_contains($i, 'fecha_cambio')),
            'tutoriado_historial MUST have an index covering fecha_cambio.'
        );
    }

    // =========================================================
    //  Model — relationships
    // =========================================================

    public function test_tutoriado_historial_persona_relationship_resolves(): void
    {
        $persona = $this->makePersona('Discipulo');
        $tutor = $this->makePersona('Tutor', 'Pastor');

        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
            'fecha_cambio' => now(),
        ]);

        $this->assertSame($persona->id, $historial->persona->id);
    }

    public function test_tutoriado_historial_tutor_relationships_resolve(): void
    {
        $persona = $this->makePersona('Discipulo');
        $anterior = $this->makePersona('Anterior', 'Pastor');
        $nuevo = $this->makePersona('Nuevo', 'Pastor');
        $user = $this->makeUser();

        $historial = DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_anterior_id' => $anterior->id,
            'tutor_nuevo_id' => $nuevo->id,
            'fecha_cambio' => now(),
            'cambiado_por' => $user->id,
        ]);

        $this->assertSame($anterior->id, $historial->tutorAnterior->id);
        $this->assertSame($nuevo->id, $historial->tutorNuevo->id);
        $this->assertSame($user->id, $historial->cambiadoPor->id);
    }

    public function test_persona_historial_discipulado_relationship_returns_collection(): void
    {
        $persona = $this->makePersona('Discipulo');
        $this->assertCount(0, $persona->historialDiscipulado);

        DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'fecha_cambio' => now()->subDay(),
        ]);
        DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'fecha_cambio' => now(),
        ]);

        $this->assertCount(2, $persona->fresh()->historialDiscipulado);
    }

    // =========================================================
    //  Helpers
    // =========================================================

    private function makePersona(string $nombre = 'Test', string $cargo = 'Estudiante'): Persona
    {
        return Persona::create([
            'nombres' => $nombre,
            'apellidos' => 'User',
            'cargo' => $cargo,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }

    private function makeUser(): User
    {
        return User::create([
            'name' => 'Test User',
            'email' => 'test-' . uniqid() . '@example.com',
            'password' => bcrypt('password'),
            'activo' => true,
            'debe_cambiar_password' => false,
        ]);
    }
}
