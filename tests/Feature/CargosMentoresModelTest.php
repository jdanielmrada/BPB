<?php

namespace Tests\Feature;

use App\Models\CargosMentores;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CargosMentoresModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_model_uses_cargos_mentores_table(): void
    {
        $cargo = new CargosMentores();
        $this->assertSame('cargos_mentores', $cargo->getTable());
    }

    public function test_cargo_attribute_is_fillable_and_persists(): void
    {
        $cargo = CargosMentores::create(['cargo' => 'Pastor Principal']);
        $this->assertSame('Pastor Principal', $cargo->fresh()->cargo);

        $list = CargosMentores::pluck('cargo')->all();
        $this->assertContains('Pastor Principal', $list);
    }
}
