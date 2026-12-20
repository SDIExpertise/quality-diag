<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

final class PricingContext
{
    public function __construct(
        public readonly \DateTimeImmutable $at,
        public readonly ?int $surface = null,
        public readonly ?int $lots = null,
        public readonly ?string $postalCode = null,
        public readonly bool $paidOnline = false,
    ) {
        if (null !== $surface && $surface < 0) {
            throw new \InvalidArgumentException('Surface must be non-negative.');
        }
        if (null !== $lots && $lots < 0) {
            throw new \InvalidArgumentException('Lots must be non-negative.');
        }
    }
}
