<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\DiscipuladoHistorial;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for GET /gestor/discipulado/detalle/{type}.
 *
 * Backs the StatDetailModal in PR 2. Each stat card type is
 * verified to return the right slice of personas with the shape the
 * modal needs (id, nombres, apellidos, cedula, cargo, pastor,
 * fecha_asignacion, discipulos_count where applicable).
 */
class DiscipuladoDetalleTest extends TestCase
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
        // 'estudiante' role has no gestionar_discipulado.
        $user = User::factory()->create();
        $user->assignRole('estudiante');
        return $user;
    }

    /**
     * Helper: persona with a cargo eligible to be a tutor
     * (cargos_mentores is pre-seeded with 'Pastor', 'Líder', 'Estudiante').
     */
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

    private function makeDiscipulo(string $nombre, ?int $pastorId = null, ?string $cargo = null): Persona
    {
        return Persona::create([
            'cedula' => '000-' . str_pad((string) random_int(0, 9999999), 7, '0', STR_PAD_LEFT),
            'nombres' => $nombre,
            'apellidos' => 'Discipulo',
            'cargo' => $cargo,
            'pastor_id' => $pastorId,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }

    // =========================================================
    //  Authorization
    // =========================================================

    public function test_unauthenticated_request_is_rejected(): void
    {
        $this->getJson('/gestor/discipulado/detalle/total')
            ->assertStatus(401);
    }

    public function test_user_without_gestionar_discipulado_is_forbidden(): void
    {
        $this->actingAs($this->unauthorizedUser())
            ->getJson('/gestor/discipulado/detalle/total')
            ->assertStatus(403);
    }

    // =========================================================
    //  Type: total
    // =========================================================

    public function test_total_returns_all_personas_with_pastor_nullable(): void
    {
        $tutor = $this->makeTutor('Tutor-A');
        $conTutor = $this->makeDiscipulo('Maria', $tutor->id);
        $sinTutor = $this->makeDiscipulo('Pedro');

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/total');

        $response->assertOk();
        $response->assertJsonCount(3, 'data');

        // Order is by nombres asc; Pedro < Maria < Tutor-A.
        $response->assertJsonPath('data.0.nombres', 'Maria');
        $response->assertJsonPath('data.0.pastor.id', $tutor->id);
        $response->assertJsonPath('data.1.nombres', 'Pedro');
        $response->assertJsonPath('data.1.pastor', null);
        $response->assertJsonPath('data.2.nombres', 'Tutor-A');
        $response->assertJsonPath('data.2.pastor', null);

        // total / conTutor / sinTutor / tutores-activos should be exposed.
        $response->assertJsonPath('total', 3);
    }

    // =========================================================
    //  Type: con-tutor
    // =========================================================

    public function test_con_tutor_returns_only_personas_with_pastor(): void
    {
        $tutor = $this->makeTutor('Tutor');
        $conTutorA = $this->makeDiscipulo('Ana', $tutor->id);
        $conTutorB = $this->makeDiscipulo('Beto', $tutor->id);
        $sinTutor = $this->makeDiscipulo('Carlos');

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/con-tutor');

        $response->assertOk();
        $response->assertJsonCount(2, 'data');
        $response->assertJsonPath('total', 2);

        $response->assertJsonPath('data.0.nombres', 'Ana');
        $response->assertJsonPath('data.0.pastor.id', $tutor->id);
        $response->assertJsonPath('data.1.nombres', 'Beto');
        $response->assertJsonPath('data.1.pastor.id', $tutor->id);
    }

    // =========================================================
    //  Type: sin-tutor
    // =========================================================

    public function test_sin_tutor_returns_only_personas_without_pastor(): void
    {
        $tutor = $this->makeTutor('Tutor');
        $asignado = $this->makeDiscipulo('Asignado', $tutor->id);
        $libre1 = $this->makeDiscipulo('Libre1');
        $libre2 = $this->makeDiscipulo('Libre2');

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/sin-tutor');

        $response->assertOk();

        // The "Tutor" persona itself has no pastor_id, so the data model
        // counts it as sin-tutor. The contract here is: any persona with
        // pastor_id NULL is in the list, and Asignado (who has a pastor)
        // MUST NOT be.
        $nombres = collect($response->json('data'))->pluck('nombres')->all();
        $this->assertContains('Libre1', $nombres);
        $this->assertContains('Libre2', $nombres);
        $this->assertNotContains('Asignado', $nombres);

        // Every row in sin-tutor MUST have pastor === null.
        foreach ($response->json('data') as $row) {
            $this->assertNull($row['pastor']);
        }

        $this->assertGreaterThanOrEqual(2, $response->json('total'));
    }

    // =========================================================
    //  Type: tutores-activos
    // =========================================================

    public function test_tutores_activos_returns_only_personas_with_disciples(): void
    {
        $tutorCon1 = $this->makeTutor('Lider1');
        $tutorCon2 = $this->makeTutor('Lider2');
        $tutorSinDiscipulos = $this->makeTutor('Lider3');

        // Lider1 has 1 disciple.
        $this->makeDiscipulo('D1', $tutorCon1->id);
        // Lider2 has 2 disciples.
        $this->makeDiscipulo('D2', $tutorCon2->id);
        $this->makeDiscipulo('D3', $tutorCon2->id);
        // Lider3 has none — must NOT appear.
        $this->makeDiscipulo('D4', null);

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/tutores-activos');

        $response->assertOk();
        $response->assertJsonCount(2, 'data');

        // Order by nombres asc: Lider1, Lider2.
        $response->assertJsonPath('data.0.nombres', 'Lider1');
        $response->assertJsonPath('data.0.discipulos_count', 1);
        $response->assertJsonPath('data.1.nombres', 'Lider2');
        $response->assertJsonPath('data.1.discipulos_count', 2);
    }

    public function test_tutores_activos_excludes_discipulos_count_on_other_types(): void
    {
        $tutor = $this->makeTutor('Tutor');
        $this->makeDiscipulo('Asignado', $tutor->id);

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/con-tutor');

        $response->assertOk();
        // discipulos_count MUST be null on non tutores-activos types so
        // the modal contract is uniform.
        $this->assertNull($response->json('data.0.discipulos_count'));
    }

    // =========================================================
    //  Response shape
    // =========================================================

    public function test_response_includes_required_fields_with_correct_types(): void
    {
        $tutor = $this->makeTutor('Tutor');
        $persona = $this->makeDiscipulo('Maria', $tutor->id);

        DiscipuladoHistorial::create([
            'persona_id' => $persona->id,
            'tutor_anterior_id' => null,
            'tutor_nuevo_id' => $tutor->id,
            'fecha_cambio' => '2026-01-15 10:00:00',
            'cambiado_por' => null,
        ]);

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/con-tutor');

        $response->assertOk();
        $response->assertJsonStructure([
            'data' => [
                '*' => [
                    'id',
                    'nombres',
                    'apellidos',
                    'cedula',
                    'cargo',
                    'pastor' => [
                        'id',
                        'nombres',
                        'apellidos',
                    ],
                    'fecha_asignacion',
                    'discipulos_count',
                ],
            ],
            'current_page',
            'last_page',
            'per_page',
            'total',
        ]);

        $response->assertJsonPath('data.0.fecha_asignacion', '2026-01-15');
    }

    public function test_fecha_asignacion_is_null_when_no_historial(): void
    {
        $this->makeDiscipulo('SinHistorial');

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/sin-tutor');

        $response->assertOk();
        $response->assertJsonPath('data.0.fecha_asignacion', null);
    }

    // =========================================================
    //  Pagination
    // =========================================================

    public function test_pagination_returns_15_per_page(): void
    {
        for ($i = 0; $i < 20; $i++) {
            $this->makeDiscipulo(sprintf('Persona-%02d', $i));
        }

        $response = $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/total');

        $response->assertOk();
        $response->assertJsonCount(15, 'data');
        $response->assertJsonPath('per_page', 15);
        $response->assertJsonPath('total', 20);
        $response->assertJsonPath('last_page', 2);
    }

    // =========================================================
    //  Invalid type
    // =========================================================

    public function test_invalid_type_returns_404(): void
    {
        // Route is constrained via where() so unknown slugs never reach
        // the controller. The 404 from the route matcher is the contract.
        $this->actingAs($this->adminUser())
            ->getJson('/gestor/discipulado/detalle/no-existe-este-tipo')
            ->assertStatus(404);
    }
}
