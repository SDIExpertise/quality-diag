<?php

declare(strict_types=1);

namespace App\Package\Dto;

use App\Diagnostic\Entity\Diagnostic;
use App\Shared\Money\Money;

final class PackageComparisonLine
{
    public function __construct(
        public readonly Diagnostic $diagnostic,
        public readonly int $quantity,
        public readonly Money $unitTotalTtc,
    ) {
    }
}
