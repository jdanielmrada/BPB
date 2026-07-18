<?php

namespace Tests\Feature;

use App\Actions\EnforceRoleHierarchy;
use App\Actions\HierarchyViolationException;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EnforceRoleHierarchyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function makeUserWithRole(string $roleName): User
    {
        $user = User::factory()->create();
        $user->assignRole($roleName);
        return $user;
    }

    public function test_admin_assigns_profesor_is_allowed(): void
    {
        $admin = $this->makeUserWithRole('admin');

        // 2 < 3 — admin has higher privilege than profesor, so this is allowed.
        EnforceRoleHierarchy::handle($admin, ['profesor']);
        $this->assertTrue(true); // no exception thrown
    }

    public function test_admin_assigns_admin_is_rejected(): void
    {
        $admin = $this->makeUserWithRole('admin');

        $this->expectException(HierarchyViolationException::class);
        EnforceRoleHierarchy::handle($admin, ['admin']);
    }

    public function test_admin_assigns_superadmin_is_rejected(): void
    {
        $admin = $this->makeUserWithRole('admin');

        $this->expectException(HierarchyViolationException::class);
        EnforceRoleHierarchy::handle($admin, ['superadmin']);
    }

    public function test_superadmin_assigns_any_role_is_allowed(): void
    {
        $superadmin = $this->makeUserWithRole('superadmin');

        // All four target roles must be allowed.
        foreach (['superadmin', 'admin', 'profesor', 'estudiante'] as $target) {
            EnforceRoleHierarchy::handle($superadmin, [$target]);
        }
        $this->assertTrue(true);
    }

    public function test_profesor_assigns_estudiante_is_allowed(): void
    {
        $profesor = $this->makeUserWithRole('profesor');

        // 3 < 4 — profesor has higher privilege than estudiante, so this is allowed.
        EnforceRoleHierarchy::handle($profesor, ['estudiante']);
        $this->assertTrue(true);
    }

    public function test_profesor_assigns_profesor_is_rejected(): void
    {
        $profesor = $this->makeUserWithRole('profesor');

        $this->expectException(HierarchyViolationException::class);
        EnforceRoleHierarchy::handle($profesor, ['profesor']);
    }

    public function test_multi_role_user_uses_highest_rank_for_comparison(): void
    {
        // User has both admin (rank 2) and profesor (rank 3). Their highest privilege
        // is admin (rank 2). Trying to assign another admin MUST be rejected.
        $user = User::factory()->create();
        $user->assignRole('admin');
        $user->assignRole('profesor');

        $this->expectException(HierarchyViolationException::class);
        EnforceRoleHierarchy::handle($user, ['admin']);
    }

    public function test_exception_message_identifies_violation(): void
    {
        $admin = $this->makeUserWithRole('admin');

        try {
            EnforceRoleHierarchy::handle($admin, ['superadmin']);
            $this->fail('Expected HierarchyViolationException was not thrown');
        } catch (HierarchyViolationException $e) {
            // Message should mention the offending role to help API consumers.
            $this->assertStringContainsString('superadmin', $e->getMessage());
        }
    }
}
