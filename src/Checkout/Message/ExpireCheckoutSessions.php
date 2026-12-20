<?php

declare(strict_types=1);

namespace App\Checkout\Message;

final class ExpireCheckoutSessions
{
    public function __construct(public readonly int $batchSize = 100)
    {
        if ($batchSize < 1) {
            throw new \InvalidArgumentException('batchSize must be at least 1.');
        }
    }
}
