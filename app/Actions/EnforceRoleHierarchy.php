<?php

namespace App\Actions;

use App\Models\User;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Hierarchy enforcement for role assignment.
 *
 * The system prevents any user from assigning a system role equal to or higher
 * than their own highest role rank. Rank order (lower number = higher privilege):
 *   superadmin(1), admin(2), profesor(3), estudiante(4)
 *
 * Users with multiple roles use their highest-privilege rank for comparison.
 * The superadmin role bypasses enforcement (rank 1 always wins).
 *
 * The 422 (Unprocessable Entity) HTTP status is intentional: a hierarchy
 * violation is a semantic conflict in the request payload, not an
 * authentication or authorization failure. The controller catches the
 * exception and converts it to a 422 JSON / redirect-with-errors response.
 */
class EnforceRoleHierarchy
{
    /**
     * Rank map: role name => privilege rank (lower = more privileged).
     */
    public const RANK_MAP = [
        'superadmin' => 1,
        'admin' => 2,
        'profesor' => 3,
        'estudiante' => 4,
    ];

    /**
     * Validate that `$authUser` is allowed to assign `$requestedRoles` to another user.
     *
     * @param  array<int, string>  $requestedRoles
     *
     * @throws HierarchyViolationException when the auth user lacks the privilege
     *                                      to grant one of the requested roles.
     */
    public static function handle(User $authUser, array $requestedRoles): void
    {
        // Superadmin bypass: rank 1 always wins.
        $authRank = self::highestRank($authUser);
        if ($authRank === 1) {
            return;
        }

        // Find the LOWEST rank (highest privilege) among the requested roles.
        // If the auth user's best rank is >= (numerically greater or equal)
        // the best requested rank, the request is invalid.
        $bestRequestedRank = null;
        $bestRequestedRoleName = null;
        foreach ($requestedRoles as $roleName) {
            if (!isset(self::RANK_MAP[$roleName])) {
                // Unknown role names are rejected conservatively — protects against
                // typos sneaking through validation (`exists:roles,name` only
                // checks existence, not membership in the canonical hierarchy).
                throw new HierarchyViolationException(
                    "El rol '{$roleName}' no es un rol válido del sistema."
                );
            }
            $rank = self::RANK_MAP[$roleName];
            if ($bestRequestedRank === null || $rank < $bestRequestedRank) {
                $bestRequestedRank = $rank;
                $bestRequestedRoleName = $roleName;
            }
        }

        // No roles requested => nothing to enforce.
        if ($bestRequestedRank === null) {
            return;
        }

        // authRank is the LOWEST number among the auth user's roles.
        // If authRank >= bestRequestedRank, the auth user lacks privilege.
        if ($authRank >= $bestRequestedRank) {
            throw new HierarchyViolationException(
                "No tienes privilegios para asignar el rol '{$bestRequestedRoleName}'."
            );
        }
    }

    /**
     * Get the lowest rank number (highest privilege) among the user's roles.
     * Returns PHP_INT_MAX for users with no recognized role (treated as lowest
     * privilege, so any role assignment is denied).
     */
    private static function highestRank(User $user): int
    {
        $best = PHP_INT_MAX;
        foreach ($user->roles as $role) {
            if (!isset(self::RANK_MAP[$role->name])) {
                continue;
            }
            $rank = self::RANK_MAP[$role->name];
            if ($rank < $best) {
                $best = $rank;
            }
        }
        return $best;
    }
}
