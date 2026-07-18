<?php

namespace App\Actions;

use RuntimeException;

/**
 * Thrown when a user attempts to assign a system role equal to or higher than
 * their own. Translated into HTTP 422 by the calling controller.
 *
 * The exception intentionally does NOT extend `HttpException` so it can be
 * caught at the controller boundary and converted to the right response
 * shape (JSON for Inertia, redirect for traditional flows).
 */
class HierarchyViolationException extends RuntimeException
{
    public function __construct(string $message = 'Violación de jerarquía de roles.')
    {
        parent::__construct($message);
    }
}
