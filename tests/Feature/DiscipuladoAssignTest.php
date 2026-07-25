<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\DiscipuladoHistorial;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for POST /gestor/discipulado/assign (single) and
 * POST /gestor/discipulado/batch-assign (batch).
 *
 * Both endpoints are the only mutators for the discipulado graph and
 * MUST record a tutoriado_historial row whenever pastor_id actually
 * changes, with auth user as cambiado_por.
 */
class DiscipuladoAssignTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function adminUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('admin');
        return $user;
    }

    private function unauthorizedUser(): User
    {
        $user = User::factory()->create();
        $user->assignRole('estudiante');
        return $user;
    }

    private function makeTutor(string $nombre = 'Pastor', string $cargo = 'Pastor'): Persona
    {
        return Persona::create([
            'nombres' => $nombre,
            'apellidos' => 'Tutor',
            'cargo' => $cargo,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }

    private function makeDiscipulo(string $nombre, ?int $pastorId = null): Persona
    {
        return Persona::create([
            'cedula' => '000-' . str_pad((string) random_int(0, 9999999), 7, '0', STR_PAD_LEFT),
            'nombres' => $nombre,
            'apellidos' => 'Discipulo',
            'pastor_id' => $pastorId,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }

    // =========================================================
    //  Authorization
    // =========================================================

    public function test_assign_unauthenticated_is_rejected(): void
    {
        $tutor = $this->makeTutor();
        $persona = $this->makeDiscipulo('Maria');

        $this->postJson('/gestor/discipulado/assign', [
            'persona_id' => $persona->id,
            'tutor_id' => $tutor->id,
        ])->assertStatus(401);
    }

    public function test_assign_without_gestionar_discipulado_is_forbidden(): void
    {
        $tutor = $this->makeTutor();
        $persona = $this->makeDiscipulo('Maria');

        $this->actingAs($this->unauthorizedUser())
            ->postJson('/gestor/discipulado/assign', [
                'persona_id' => $persona->id,
                'tutor_id' => $tutor->id,
            ])
            ->assertStatus(403);
    }

    public function test_batch_assign_unauthenticated_is_rejected(): void
    {
        $tutor = $this->makeTutor();

        $this->postJson('/gestor/discipulado/batch-assign', [
            'persona_ids' => [1, 2, 3],
            'tutor_id' => $tutor->id,
        ])->assertStatus(401);
    }

    public function test_batch_assign_without_gestionar_discipulado_is_forbidden(): void
    {
        $tutor = $this->makeTutor();

        $this->actingAs($this->unauthorizedUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [1, 2, 3],
                'tutor_id' => $tutor->id,
            ])
            ->assertStatus(403);
    }

    // =========================================================
    //  POST /discipulado/assign  (single)
    // =========================================================

    public function test_first_assign_creates_historial_with_null_anterior(): void
    {
        $admin = $this->adminUser();
        $tutor = $this->makeTutor('Pastor-Juan');
        $persona = $this->makeDiscipulo('Maria');

        $this->assertDatabaseCount('tutoriado_historial', 0);

        $response = $this->actingAs($admin)->postJson('/gestor/discipulado/assign', [
            'persona_id' => $persona->id,
            'tutor_id' => $tutor->id,
        ]);

        $response->assertOk();
        $response->assertJson(['success' => true]);

        $this->assertDatabaseHas('personas', [
            'id' => $persona->id,
            'pastor_id' => $tutor->id,
        ]);

        $this->assertDatabaseCount('tutoriado_historial', 1);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $persona->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
            'cambiado_por' => $admin->id,
            'motivo' => null,
        ]);
    }

    public function test_reassign_creates_historial_with_anterior(): void
    {
        $admin = $this->adminUser();
        $tutorA = $this->makeTutor('Tutor-A');
        $tutorB = $this->makeTutor('Tutor-B');
        $persona = $this->makeDiscipulo('Maria', $tutorA->id);

        $this->actingAs($admin)->postJson('/gestor/discipulado/assign', [
            'persona_id' => $persona->id,
            'tutor_id' => $tutorB->id,
        ])->assertOk();

        $this->assertDatabaseCount('tutoriado_historial', 1);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $persona->id,
            'tutor_anterior_id' => $tutorA->id,
            'tutor_nuevo_id' => $tutorB->id,
            'cambiado_por' => $admin->id,
        ]);
    }

    public function test_assign_with_same_tutor_creates_no_historial(): void
    {
        $tutor = $this->makeTutor();
        $persona = $this->makeDiscipulo('Maria', $tutor->id);

        $this->actingAs($this->adminUser())->postJson('/gestor/discipulado/assign', [
            'persona_id' => $persona->id,
            'tutor_id' => $tutor->id,
        ])->assertOk();

        // Same tutor, no actual change → no historial row.
        $this->assertDatabaseCount('tutoriado_historial', 0);
    }

    public function test_assign_with_invalid_persona_id_returns_422(): void
    {
        $tutor = $this->makeTutor();

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/assign', [
                'persona_id' => 999999,
                'tutor_id' => $tutor->id,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['persona_id']);
    }

    public function test_assign_with_invalid_tutor_id_returns_422(): void
    {
        $persona = $this->makeDiscipulo('Maria');

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/assign', [
                'persona_id' => $persona->id,
                'tutor_id' => 999999,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['tutor_id']);
    }

    public function test_assign_with_missing_persona_id_returns_422(): void
    {
        $tutor = $this->makeTutor();

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/assign', [
                'tutor_id' => $tutor->id,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['persona_id']);
    }

    public function test_assign_atomically_updates_in_transaction(): void
    {
        $tutor = $this->makeTutor();
        $persona = $this->makeDiscipulo('Maria');

        $this->actingAs($this->adminUser())->postJson('/gestor/discipulado/assign', [
            'persona_id' => $persona->id,
            'tutor_id' => $tutor->id,
        ])->assertOk();

        // Both writes landed in the same tx.
        $this->assertDatabaseHas('personas', ['id' => $persona->id, 'pastor_id' => $tutor->id]);
        $this->assertDatabaseCount('tutoriado_historial', 1);
    }

    // =========================================================
    //  POST /discipulado/batch-assign
    // =========================================================

    public function test_batch_assign_creates_historial_for_each_persona(): void
    {
        $admin = $this->adminUser();
        $tutor = $this->makeTutor('Pastor-Ana');
        $p1 = $this->makeDiscipulo('Persona-1');
        $p2 = $this->makeDiscipulo('Persona-2');
        $p3 = $this->makeDiscipulo('Persona-3');

        $response = $this->actingAs($admin)->postJson('/gestor/discipulado/batch-assign', [
            'persona_ids' => [$p1->id, $p2->id, $p3->id],
            'tutor_id' => $tutor->id,
        ]);

        $response->assertOk();
        $response->assertJson(['success' => true, 'assigned' => 3, 'skipped' => 0]);

        // Each persona now points at the new tutor.
        $this->assertDatabaseHas('personas', ['id' => $p1->id, 'pastor_id' => $tutor->id]);
        $this->assertDatabaseHas('personas', ['id' => $p2->id, 'pastor_id' => $tutor->id]);
        $this->assertDatabaseHas('personas', ['id' => $p3->id, 'pastor_id' => $tutor->id]);

        // Three historial rows, all with null anterior (first assignment).
        $this->assertDatabaseCount('tutoriado_historial', 3);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $p1->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
            'motivo' => null,
            'cambiado_por' => $admin->id,
        ]);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $p2->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
        ]);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $p3->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
        ]);
    }

    public function test_batch_assign_with_motivo_persists_motivo_on_each_row(): void
    {
        $admin = $this->adminUser();
        $tutorOld = $this->makeTutor('Tutor-Old');
        $tutorNew = $this->makeTutor('Tutor-New');
        $p1 = $this->makeDiscipulo('Libre1');
        $p2 = $this->makeDiscipulo('Asignado', $tutorOld->id);

        $response = $this->actingAs($admin)->postJson('/gestor/discipulado/batch-assign', [
            'persona_ids' => [$p1->id, $p2->id],
            'tutor_id' => $tutorNew->id,
            'motivo' => 'Reasignación trimestral',
        ]);

        $response->assertOk();
        $response->assertJson(['success' => true, 'assigned' => 2, 'skipped' => 0]);

        $this->assertDatabaseCount('tutoriado_historial', 2);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $p1->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutorNew->id,
            'motivo' => 'Reasignación trimestral',
        ]);
        $this->assertDatabaseHas('tutoriado_historial', [
            'persona_id' => $p2->id,
            'tutor_anterior_id' => $tutorOld->id,
            'tutor_nuevo_id' => $tutorNew->id,
            'motivo' => 'Reasignación trimestral',
        ]);
    }

    public function test_batch_assign_with_reassignment_and_empty_motivo_returns_422(): void
    {
        $tutorOld = $this->makeTutor('Tutor-Old');
        $tutorNew = $this->makeTutor('Tutor-New');
        $pYaAsignado = $this->makeDiscipulo('Asignado', $tutorOld->id);

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [$pYaAsignado->id],
                'tutor_id' => $tutorNew->id,
                // motivo omitted
            ]);

        $response->assertStatus(422);
        $response->assertJson(['success' => false]);

        // NO partial writes — transaction integrity preserved.
        $this->assertDatabaseCount('tutoriado_historial', 0);
        $this->assertDatabaseHas('personas', [
            'id' => $pYaAsignado->id,
            'pastor_id' => $tutorOld->id,
        ]);
    }

    public function test_batch_assign_with_all_sin_tutor_succeeds_without_motivo(): void
    {
        $tutor = $this->makeTutor();
        $p1 = $this->makeDiscipulo('Libre1');
        $p2 = $this->makeDiscipulo('Libre2');

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [$p1->id, $p2->id],
                'tutor_id' => $tutor->id,
                // motivo omitted — but everyone is sin-tutor, so it's fine.
            ]);

        $response->assertOk();
        $response->assertJson(['success' => true, 'assigned' => 2]);
    }

    public function test_batch_assign_with_empty_persona_ids_returns_422(): void
    {
        $tutor = $this->makeTutor();

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [],
                'tutor_id' => $tutor->id,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['persona_ids']);
    }

    public function test_batch_assign_with_invalid_tutor_id_returns_422(): void
    {
        $p1 = $this->makeDiscipulo('Maria');

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [$p1->id],
                'tutor_id' => 999999,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['tutor_id']);
    }

    public function test_batch_assign_with_nonexistent_persona_id_returns_422(): void
    {
        $tutor = $this->makeTutor();

        $response = $this->actingAs($this->adminUser())
            ->postJson('/gestor/discipulado/batch-assign', [
                'persona_ids' => [999999],
                'tutor_id' => $tutor->id,
            ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['persona_ids.0']);
    }

    public function test_batch_assign_motivo_is_truncated_at_500_chars(): void
    {
        $admin = $this->adminUser();
        $tutor = $this->makeTutor();
        $p = $this->makeDiscipulo('Maria');

        $longMotivo = str_repeat('a', 600);

        $response = $this->actingAs($admin)->postJson('/gestor/discipulado/batch-assign', [
            'persona_ids' => [$p->id],
            'tutor_id' => $tutor->id,
            'motivo' => $longMotivo,
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['motivo']);
    }
}
