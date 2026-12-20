<?php

declare(strict_types=1);

namespace App\Package\Service;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Entity\DiagnosticPackageItem;
use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

final class PackagePriceCalculator
{
    public function __construct(
        private readonly DiagnosticPackageItemRepository $items,
        private readonly DiagnosticRepository $diagnostics,
        private readonly PriceCalculator $prices,
    ) {
    }

    public function unitTotalTtc(DiagnosticPackage $package, PricingContext $context): Money
    {
        $currency = Currency::eur();
        $total = Money::of('0', $currency);

        foreach ($this->resolveLines($package) as [$diagnostic, $item]) {
            $quote = $this->prices->calculate($diagnostic, $context);
            $total = $total->add($quote->totalTtc->multiply((string) $item->quantity()));
        }

        return $total;
    }

    public function packageTotalTtc(DiagnosticPackage $package, PricingContext $context): Money
    {
        if (PackagePricingMode::FIXED === $package->pricingMode()) {
            /** @var string $amount */
            $amount = $package->fixedPriceAmount();
            /** @var string $currencyCode */
            $currencyCode = $package->fixedPriceCurrency();
            return Money::of($amount, new Currency($currencyCode));
        }

        $sum = $this->unitTotalTtc($package, $context);
        return $this->applyDiscount($sum, $package->discountRules());
    }

    /**
     * @return list<array{0: Diagnostic, 1: DiagnosticPackageItem}>
     */
    public function resolveLines(DiagnosticPackage $package): array
    {
        $resolved = [];
        foreach ($this->items->findByPackage($package) as $item) {
            $diagnostic = $this->diagnostics->find($item->diagnosticId());
            if (null === $diagnostic) {
                throw new \DomainException(sprintf(
                    'Diagnostic "%s" referenced by package "%s" is missing.',
                    (string) $item->diagnosticId(),
                    $package->name(),
                ));
            }
            $resolved[] = [$diagnostic, $item];
        }
        return $resolved;
    }

    /**
     * @param array<string, mixed> $rules
     */
    private function applyDiscount(Money $sum, array $rules): Money
    {
        if ([] === $rules) {
            return $sum;
        }

        $type = $rules['type'] ?? null;
        $value = $rules['value'] ?? null;

        if (!is_string($type) || !is_string($value)) {
            return $sum;
        }

        $discounted = match ($type) {
            'percent' => $sum->sub($sum->multiply(bcdiv($value, '100', 4))),
            'amount' => $sum->sub(new Money($value, $sum->currency)),
            default => $sum,
        };

        $zero = Money::of('0', $sum->currency);
        if (bccomp($discounted->amount, $zero->amount, 2) < 0) {
            return $zero;
        }
        return $discounted;
    }
}
