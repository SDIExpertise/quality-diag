<?php

declare(strict_types=1);

namespace App\Package\Service;

use App\Package\Dto\PackageComparison;
use App\Package\Dto\PackageComparisonLine;
use App\Package\Entity\DiagnosticPackage;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

final class PackageComparator
{
    public function __construct(
        private readonly PackagePriceCalculator $packagePrices,
        private readonly PriceCalculator $prices,
    ) {
    }

    public function compare(DiagnosticPackage $package, PricingContext $context): PackageComparison
    {
        $currency = Currency::eur();
        $unitTotal = Money::of('0', $currency);
        $lines = [];

        foreach ($this->packagePrices->resolveLines($package) as [$diagnostic, $item]) {
            $quote = $this->prices->calculate($diagnostic, $context);
            $lineTotal = $quote->totalTtc->multiply((string) $item->quantity());
            $unitTotal = $unitTotal->add($lineTotal);
            $lines[] = new PackageComparisonLine($diagnostic, $item->quantity(), $lineTotal);
        }

        $packageTotal = $this->packagePrices->packageTotalTtc($package, $context);
        $economy = $this->positiveDifference($unitTotal, $packageTotal);

        return new PackageComparison(
            package: $package,
            unitTotal: $unitTotal,
            packageTotal: $packageTotal,
            economy: $economy,
            lines: $lines,
        );
    }

    private function positiveDifference(Money $unit, Money $package): Money
    {
        $diff = $unit->sub($package);
        if (bccomp($diff->amount, '0', 2) < 0) {
            return Money::of('0', $unit->currency);
        }
        return $diff;
    }
}
