<?php

namespace Tests\Feature;

use App\Models\AfiLevel;
use App\Models\AfiStudent;
use App\Models\Cohorte;
use App\Models\Persona;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AfiStudentEnrollmentTest extends TestCase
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

    private function makeLevel(): AfiLevel
    {
        return AfiLevel::create([
            'slug' => 'affirm',
            'order' => 1,
            'color_token' => 'green',
            'icon_name' => 'Anchor',
            'name_es' => 'Afírmate',
            'name_en' => 'Affirm',
            'tagline_es' => 'Bases',
            'tagline_en' => 'Foundations',
            'description_es' => 'desc',
            'description_en' => 'desc',
            'duration_weeks' => 10,
        ]);
    }

    private function makePersona(array $attrs = []): Persona
    {
        return Persona::create(array_merge([
            'nombres' => 'A',
            'apellidos' => 'B',
            'bautismo_agua' => true,
            'se_congrega' => true,
        ], $attrs));
    }

    private function makeCohorte(AfiLevel $level, string $nombre = 'C1'): Cohorte
    {
        return Cohorte::create([
            'nombre' => $nombre,
            'afi_level_id' => $level->id,
            'fecha_inicio' => '2026-02-01',
            'activa' => true,
        ]);
    }

    // =========================================================
    //  Index
    // =========================================================

    public function test_index_returns_paginated_estudiantes(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona(['nombres' => 'Test', 'apellidos' => 'Ap']);
        $mentor = $this->makePersona(['nombres' => 'M', 'apellidos' => 'T', 'email' => 'm@x.com']);
        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'mentor_id' => $mentor->id,
            'joined_at' => '2026-01-01',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/afi-estudiantes');

        $response->assertOk();
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/AfiEstudiantes/Index')
                ->has('estudiantes.data', 1)
                ->where('estudiantes.data.0.persona.nombres', 'Test')
                ->where('estudiantes.data.0.mentor.nombres', 'M')
                ->etc()
        );
    }

    public function test_index_filters_by_cohorte_id(): void
    {
        $level = $this->makeLevel();
        $c1 = $this->makeCohorte($level, 'C1');
        $c2 = $this->makeCohorte($level, 'C2');
        $p1 = $this->makePersona(['nombres' => 'P1', 'email' => 'p1@x.com']);
        $p2 = $this->makePersona(['nombres' => 'P2', 'email' => 'p2@x.com']);
        AfiStudent::create(['persona_id' => $p1->id, 'afi_level_id' => $level->id, 'cohorte_id' => $c1->id, 'joined_at' => '2026-01-01']);
        AfiStudent::create(['persona_id' => $p2->id, 'afi_level_id' => $level->id, 'cohorte_id' => $c2->id, 'joined_at' => '2026-01-01']);

        $response = $this->actingAs($this->adminUser())
            ->get("/gestor/afi-estudiantes?cohorte_id={$c1->id}");

        $response->assertInertia(
            fn ($page) => $page->has('estudiantes.data', 1)->where('estudiantes.data.0.persona.nombres', 'P1')->etc()
        );
    }

    public function test_index_searches_by_persona_name(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['nombres' => 'Lucas', 'email' => 'l@x.com']);
        $p2 = $this->makePersona(['nombres' => 'Sofia', 'email' => 's@x.com']);
        AfiStudent::create(['persona_id' => $p1->id, 'afi_level_id' => $level->id, 'cohorte_id' => $cohorte->id, 'joined_at' => '2026-01-01']);
        AfiStudent::create(['persona_id' => $p2->id, 'afi_level_id' => $level->id, 'cohorte_id' => $cohorte->id, 'joined_at' => '2026-01-01']);

        $response = $this->actingAs($this->adminUser())
            ->get('/gestor/afi-estudiantes?search=Lucas');

        $response->assertInertia(
            fn ($page) => $page->has('estudiantes.data', 1)->etc()
        );
    }

    // =========================================================
    //  Store
    // =========================================================

    public function test_store_enrolls_persona_in_cohorte_with_mentor(): void
    {
        // AFI v2: single-persona enrollment still works via the new
        // persona_ids[] contract. Mentor is auto-assigned from cohorte.profesor_id.
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'Profe', 'email' => 'profe@x.com']);
        $cohorte = $this->makeCohorte($level);
        $cohorte->update(['profesor_id' => $profesor->id]);
        $persona = $this->makePersona(['nombres' => 'Est', 'email' => 'e@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.afi-estudiantes.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('afi_students', [
            'persona_id' => $persona->id,
            'cohorte_id' => $cohorte->id,
            'mentor_id' => $profesor->id,
        ]);
    }

    public function test_store_prevents_duplicate_enrollment_in_same_cohorte(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        // Submitting the same persona again with the same cohorte.
        // The new store() treats duplicates as silent skip (not error), but
        // we also accept that the result redirect is to the index (no validation
        // error). Verify no NEW row was created.
        $before = AfiStudent::where('persona_id', $persona->id)->where('cohorte_id', $cohorte->id)->count();

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.afi-estudiantes.index'));
        $after = AfiStudent::where('persona_id', $persona->id)->where('cohorte_id', $cohorte->id)->count();
        $this->assertSame($before, $after, 'Duplicate enrollment must not create a new row.');
    }

    public function test_store_allows_same_persona_in_multiple_cohortes(): void
    {
        $level = $this->makeLevel();
        $c1 = $this->makeCohorte($level, 'C1');
        $c2 = $this->makeCohorte($level, 'C2');
        $persona = $this->makePersona();

        AfiStudent::create(['persona_id' => $persona->id, 'afi_level_id' => $level->id, 'cohorte_id' => $c1->id, 'joined_at' => '2026-01-01']);

        $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $c2->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-08-01',
            ])
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertSame(2, AfiStudent::where('persona_id', $persona->id)->count());
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.afi-estudiantes.create'))
            ->post('/gestor/afi-estudiantes', []);

        $response->assertRedirect(route('gestor.afi-estudiantes.create'));
        $response->assertSessionHasErrors(['persona_ids', 'cohorte_id', 'afi_level_id', 'joined_at']);
    }

    public function test_store_403_without_inscribir_estudiante(): void
    {
        $user = User::factory()->create();
        $user->assignRole('estudiante');

        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();

        $response = $this->actingAs($user)
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-01-01',
            ]);

        $response->assertForbidden();
    }

    // =========================================================
    //  Update
    // =========================================================

    public function test_update_changes_cohorte(): void
    {
        $level = $this->makeLevel();
        $c1 = $this->makeCohorte($level, 'C1');
        $c2 = $this->makeCohorte($level, 'C2');
        $persona = $this->makePersona();
        $student = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $c1->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/afi-estudiantes/{$student->id}", [
                'persona_id' => $persona->id,
                'cohorte_id' => $c2->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-01-01',
            ])
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertDatabaseHas('afi_students', [
            'id' => $student->id,
            'cohorte_id' => $c2->id,
        ]);
    }

    public function test_update_changes_mentor_via_cohorte_profesor(): void
    {
        // AFI v2: update derives mentor_id from the new cohorte's profesor_id.
        $level = $this->makeLevel();
        $cohorteA = $this->makeCohorte($level, 'A');
        $cohorteB = $this->makeCohorte($level, 'B');
        $profesorA = $this->makePersona(['email' => 'a@x.com']);
        $profesorB = $this->makePersona(['email' => 'b@x.com']);
        $cohorteA->update(['profesor_id' => $profesorA->id]);
        $cohorteB->update(['profesor_id' => $profesorB->id]);
        $persona = $this->makePersona();
        $student = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorteA->id,
            'mentor_id' => $profesorA->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->actingAs($this->adminUser())
            ->put("/gestor/afi-estudiantes/{$student->id}", [
                'persona_id' => $persona->id,
                'cohorte_id' => $cohorteB->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-01-01',
            ])
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertDatabaseHas('afi_students', [
            'id' => $student->id,
            'mentor_id' => $profesorB->id,
        ]);
    }

    // =========================================================
    //  Destroy
    // =========================================================

    public function test_destroy_unenrolls_student(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $persona = $this->makePersona();
        $student = AfiStudent::create([
            'persona_id' => $persona->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        $this->actingAs($this->adminUser())
            ->delete("/gestor/afi-estudiantes/{$student->id}")
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertDatabaseMissing('afi_students', ['id' => $student->id]);
    }

    // =========================================================
    //  Mass enrollment (AFI v2) — persona_ids[], DB::transaction
    // =========================================================

    public function test_store_enrolls_multiple_personas_in_one_request(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['nombres' => 'P1', 'email' => 'p1@x.com']);
        $p2 = $this->makePersona(['nombres' => 'P2', 'email' => 'p2@x.com']);
        $p3 = $this->makePersona(['nombres' => 'P3', 'email' => 'p3@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$p1->id, $p2->id, $p3->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertSame(3, AfiStudent::where('cohorte_id', $cohorte->id)->count());
        foreach ([$p1, $p2, $p3] as $p) {
            $this->assertDatabaseHas('afi_students', [
                'persona_id' => $p->id,
                'cohorte_id' => $cohorte->id,
            ]);
        }
    }

    public function test_store_auto_assigns_mentor_from_cohorte_profesor(): void
    {
        $level = $this->makeLevel();
        $profesor = $this->makePersona(['nombres' => 'Profe', 'email' => 'profe@x.com']);
        $cohorte = $this->makeCohorte($level);
        $cohorte->update(['profesor_id' => $profesor->id]);
        $persona = $this->makePersona(['email' => 'p@x.com']);

        $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ])
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $this->assertDatabaseHas('afi_students', [
            'persona_id' => $persona->id,
            'cohorte_id' => $cohorte->id,
            'mentor_id' => $profesor->id,
        ]);
    }

    public function test_store_assigns_null_mentor_when_cohorte_has_no_profesor(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level); // no profesor_id
        $persona = $this->makePersona(['email' => 'p@x.com']);

        $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$persona->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ])
            ->assertRedirect(route('gestor.afi-estudiantes.index'));

        $student = AfiStudent::where('persona_id', $persona->id)->first();
        $this->assertNull($student->mentor_id);
    }

    public function test_store_skips_duplicates_in_mass_enrollment(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['email' => 'p1@x.com']);
        $p2 = $this->makePersona(['email' => 'p2@x.com']);
        // p1 is already enrolled
        AfiStudent::create([
            'persona_id' => $p1->id,
            'afi_level_id' => $level->id,
            'cohorte_id' => $cohorte->id,
            'joined_at' => '2026-01-01',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$p1->id, $p2->id],
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        $response->assertRedirect(route('gestor.afi-estudiantes.index'));
        // p1 was already there, p2 is new
        $this->assertSame(2, AfiStudent::where('cohorte_id', $cohorte->id)->count());
    }

    public function test_store_rolls_back_on_invalid_persona_id(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $p1 = $this->makePersona(['email' => 'p1@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.afi-estudiantes.create'))
            ->post('/gestor/afi-estudiantes', [
                'persona_ids' => [$p1->id, 99999], // 99999 doesn't exist
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        // Should return validation error (persona_ids.*.exists fails)
        $response->assertSessionHasErrors();
        // p1 should NOT have been created (transaction rollback)
        $this->assertSame(0, AfiStudent::where('cohorte_id', $cohorte->id)->count());
    }

    public function test_store_validates_persona_ids_is_required(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);

        $response = $this->actingAs($this->adminUser())
            ->from(route('gestor.afi-estudiantes.create'))
            ->post('/gestor/afi-estudiantes', [
                'cohorte_id' => $cohorte->id,
                'afi_level_id' => $level->id,
                'joined_at' => '2026-02-01',
            ]);

        $response->assertSessionHasErrors('persona_ids');
    }

    public function test_create_form_no_longer_exposes_mentor_selector(): void
    {
        $level = $this->makeLevel();
        $cohorte = $this->makeCohorte($level);
        $this->makePersona(['email' => 'p@x.com']);

        $response = $this->actingAs($this->adminUser())
            ->get(route('gestor.afi-estudiantes.create'));

        $response->assertOk();
        // The redesigned create form does NOT pass `mentores` (per AFI v2 spec —
        // mentor is auto-assigned from cohorte.profesor_id).
        $response->assertInertia(
            fn ($page) => $page
                ->component('Gestor/Afi/AfiEstudiantes/Create')
                ->missing('mentores')
                ->has('cohortes')
                ->etc()
        );
    }
}
