<?php

declare(strict_types=1);

namespace App\Pricing\Versioning;

final class PricingVersion
{
    public function __construct(
        public readonly string $id,
        public readonly \DateTimeImmutable $effectiveFrom,
        public readonly ?\DateTimeImmutable $effectiveTo = null,
    ) {
        if ('' === trim($id)) {
            throw new \InvalidArgumentException('PricingVersion id must not be empty.');
        }
        if (null !== $effectiveTo && $effectiveTo <= $effectiveFrom) {
            throw new \InvalidArgumentException('effectiveTo must be strictly after effectiveFrom.');
        }
    }

    public function covers(\DateTimeImmutable $at): bool
    {
        if ($at < $this->effectiveFrom) {
            return false;
        }
        if (null !== $this->effectiveTo && $at >= $this->effectiveTo) {
            return false;
        }
        return true;
    }
}
