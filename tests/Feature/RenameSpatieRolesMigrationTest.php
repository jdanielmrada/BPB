<?php

namespace Tests\Feature;

use Database\Migrations\RenameSpatieRoles;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RenameSpatieRolesMigrationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Seed the 4 legacy Spatie role names that the migration is expected to rename.
     * These represent the state of the `roles` table immediately BEFORE the migration runs.
     */
    private function seedLegacyRoles(): void
    {
        Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'Pastor', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'Líder', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'Estudiante', 'guard_name' => 'web']);
    }

    /**
     * Instantiate the anonymous migration class from its file.
     * The file returns an anonymous Migration subclass, which is the project pattern.
     */
    private function migrationInstance(): \Illuminate\Database\Migrations\Migration
    {
        return require base_path('database/migrations/2026_07_17_000000_rename_spatie_roles.php');
    }

    public function test_migration_renames_all_four_legacy_roles_to_new_names(): void
    {
        $this->seedLegacyRoles();

        // Sanity check: legacy names must exist before the migration.
        $this->assertTrue(Role::where('name', 'Super Admin')->exists());
        $this->assertTrue(Role::where('name', 'Pastor')->exists());
        $this->assertTrue(Role::where('name', 'Líder')->exists());
        $this->assertTrue(Role::where('name', 'Estudiante')->exists());

        $this->migrationInstance()->up();

        $this->assertTrue(Role::where('name', 'superadmin')->exists(), 'superadmin role MUST exist after migration');
        $this->assertTrue(Role::where('name', 'admin')->exists(), 'admin role MUST exist after migration');
        $this->assertTrue(Role::where('name', 'profesor')->exists(), 'profesor role MUST exist after migration');
        $this->assertTrue(Role::where('name', 'estudiante')->exists(), 'estudiante role MUST exist after migration');

        // Old names must be gone.
        $this->assertFalse(Role::where('name', 'Super Admin')->exists(), 'Legacy "Super Admin" MUST be renamed');
        $this->assertFalse(Role::where('name', 'Pastor')->exists(), 'Legacy "Pastor" MUST be renamed');
        $this->assertFalse(Role::where('name', 'Líder')->exists(), 'Legacy "Líder" MUST be renamed');
        $this->assertFalse(Role::where('name', 'Estudiante')->exists(), 'Legacy "Estudiante" MUST be renamed');
    }

    public function test_migration_is_idempotent_when_run_twice(): void
    {
        $this->seedLegacyRoles();
        $this->migrationInstance()->up();

        // Running the migration AGAIN on already-renamed data MUST NOT throw and MUST NOT duplicate.
        $this->migrationInstance()->up();

        // Still exactly 4 roles — no duplicates, no missing.
        $this->assertSame(4, Role::count());
        $this->assertTrue(Role::where('name', 'superadmin')->exists());
        $this->assertTrue(Role::where('name', 'admin')->exists());
        $this->assertTrue(Role::where('name', 'profesor')->exists());
        $this->assertTrue(Role::where('name', 'estudiante')->exists());
    }

    public function test_migration_rollback_restores_legacy_role_names(): void
    {
        $this->seedLegacyRoles();
        $this->migrationInstance()->up();

        // Confirm rename happened.
        $this->assertTrue(Role::where('name', 'superadmin')->exists());

        $this->migrationInstance()->down();

        // After rollback the legacy names should be back.
        $this->assertTrue(Role::where('name', 'Super Admin')->exists(), 'Rollback MUST restore "Super Admin"');
        $this->assertTrue(Role::where('name', 'Pastor')->exists(), 'Rollback MUST restore "Pastor"');
        $this->assertTrue(Role::where('name', 'Líder')->exists(), 'Rollback MUST restore "Líder"');
        $this->assertTrue(Role::where('name', 'Estudiante')->exists(), 'Rollback MUST restore "Estudiante"');
    }
}
