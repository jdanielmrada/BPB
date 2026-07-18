<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Role;

return new class extends Migration
{
    /**
     * Idempotent rename of the four legacy Spatie roles to the new lowercase canonical names.
     *
     * Mapping:
     *   "Super Admin"  -> "superadmin"
     *   "Pastor"       -> "admin"
     *   "Líder"        -> "profesor"
     *   "Estudiante"   -> "estudiante"
     *
     * Each rename is guarded by `Role::where('name', $old)->exists()` so re-running the
     * migration on already-renamed data is a no-op (safe in CI / reset-db scenarios).
     */
    public function up(): void
    {
        $mapping = [
            'Super Admin' => 'superadmin',
            'Pastor' => 'admin',
            'Líder' => 'profesor',
            'Estudiante' => 'estudiante',
        ];

        foreach ($mapping as $old => $new) {
            if (!Role::where('name', $old)->exists()) {
                // Nothing to rename — the legacy role is not present.
                continue;
            }

            if (Role::where('name', $new)->exists()) {
                // Collision: the new canonical name is already taken (e.g. a
                // hand-created role from a previous run / partial migration).
                // Drop the legacy duplicate so the rename can land on the
                // existing canonical row without violating the unique
                // constraint.
                Role::where('name', $old)->delete();

                continue;
            }

            Role::where('name', $old)->update(['name' => $new]);
        }
    }

    /**
     * Reverse the rename so a `migrate:rollback` restores the legacy names.
     * Same idempotency guard as up().
     */
    public function down(): void
    {
        $reverseMapping = [
            'superadmin' => 'Super Admin',
            'admin' => 'Pastor',
            'profesor' => 'Líder',
            'estudiante' => 'Estudiante',
        ];

        foreach ($reverseMapping as $new => $old) {
            if (Role::where('name', $new)->exists()) {
                Role::where('name', $new)->update(['name' => $old]);
            }
        }
    }
};
