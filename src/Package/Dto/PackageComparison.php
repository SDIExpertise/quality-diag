<?php

declare(strict_types=1);

namespace App\Package\Dto;

use App\Package\Entity\DiagnosticPackage;
use App\Shared\Money\Money;

final class PackageComparison
{
    /**
     * @param list<PackageComparisonLine> $lines
     */
    public function __construct(
        public readonly DiagnosticPackage $package,
        public readonly Money $unitTotal,
        public readonly Money $packageTotal,
        public readonly Money $economy,
        public readonly array $lines,
    ) {
    }
}
