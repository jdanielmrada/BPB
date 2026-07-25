<?php

namespace Tests\Feature;

use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PersonaSearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function authUser(): User
    {
        return User::factory()->create();
    }

    private function makePersona(string $nombres, string $apellidos): Persona
    {
        return Persona::create([
            'nombres' => $nombres,
            'apellidos' => $apellidos,
            'bautismo_agua' => true,
            'se_congrega' => true,
        ]);
    }

    // =========================================================
    //  Authentication
    // =========================================================

    public function test_unauthenticated_request_is_rejected(): void
    {
        $this->getJson('/gestor/personas/search?q=Juan')
            ->assertStatus(401);
    }

    public function test_authenticated_user_can_access_search(): void
    {
        $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=')
            ->assertOk();
    }

    public function test_search_requires_no_specific_permission(): void
    {
        // The 'estudiante' role only has ver_afi and ver_eventos — no search permission.
        $user = User::factory()->create();
        $user->assignRole('estudiante');

        $this->actingAs($user)
            ->getJson('/gestor/personas/search?q=')
            ->assertOk();
    }

    // =========================================================
    //  Query length
    // =========================================================

    public function test_search_with_less_than_4_chars_returns_empty(): void
    {
        $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Ju');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    public function test_search_with_4_or_more_chars_returns_results(): void
    {
        $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Juan');

        $response->assertOk();
        $response->assertJsonCount(1);
        $response->assertJsonFragment(['nombres' => 'Juan', 'apellidos' => 'Pérez']);
    }

    public function test_search_matches_apellidos_too(): void
    {
        $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Pérez');

        $response->assertOk();
        $response->assertJsonCount(1);
    }

    public function test_search_unmatched_returns_empty(): void
    {
        $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=zzzzzz');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    // =========================================================
    //  Capping
    // =========================================================

    public function test_results_capped_at_20(): void
    {
        for ($i = 0; $i < 25; $i++) {
            $this->makePersona("Juan{$i}", "Apellido{$i}");
        }

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Juan');

        $response->assertOk();
        $count = count($response->json());
        $this->assertLessThanOrEqual(20, $count);
        $this->assertSame(20, $count);
    }

    public function test_response_shape_returns_id_nombres_apellidos(): void
    {
        $persona = $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Juan');

        $response->assertOk();
        $response->assertJsonStructure([
            '*' => ['id', 'nombres', 'apellidos', 'pastor_id'],
        ]);
        $this->assertSame($persona->id, $response->json()[0]['id']);
    }

    // =========================================================
    // pastor_id (discipulado — AssignTutorModal contract)
    // =========================================================

    public function test_search_response_includes_pastor_id_when_assigned(): void
    {
        $tutor = $this->makePersona('Carlos', 'Ramírez');
        $persona = $this->makePersona('Juan', 'Pérez');
        $persona->update(['pastor_id' => $tutor->id]);

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Juan');

        $response->assertOk();
        $response->assertJsonFragment([
            'id' => $persona->id,
            'pastor_id' => $tutor->id,
        ]);
    }

    public function test_search_response_includes_null_pastor_id_when_unassigned(): void
    {
        $this->makePersona('Juan', 'Pérez');

        $response = $this->actingAs($this->authUser())
            ->getJson('/gestor/personas/search?q=Juan');

        $response->assertOk();
        $row = $response->json()[0];
        $this->assertArrayHasKey('pastor_id', $row);
        $this->assertNull($row['pastor_id']);
    }
}
