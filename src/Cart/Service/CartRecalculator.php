<?php

declare(strict_types=1);

namespace App\Cart\Service;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Package\Service\PackagePriceCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Enum\PriceStatus;
use App\Shared\Money\Money;

/**
 * Recomputes every cart line against the current pricing context,
 * then aggregates cart-level totals (PRD §15.11).
 */
class CartRecalculator
{
    public function __construct(
        private readonly DiagnosticRepository $diagnostics,
        private readonly DiagnosticPackageRepository $packages,
        private readonly PriceCalculator $prices,
        private readonly PackagePriceCalculator $packagePrices,
    ) {
    }

    public function recalculate(Cart $cart, PricingContext $context, \DateTimeImmutable $at): void
    {
        $currency = $cart->currency();
        $zero = Money::of('0', $currency);
        $status = PriceStatus::FINAL;

        /** @var list<CartItem> $unit */
        $unit = [];
        /** @var array<string, list<CartItem>> $packageGroups */
        $packageGroups = [];

        foreach ($cart->items() as $item) {
            if (CartItemSource::UNIT === $item->sourceType()) {
                $unit[] = $item;
            } else {
                /** @var \Symfony\Component\Uid\Ulid $pid */
                $pid = $item->packageId();
                $packageGroups[(string) $pid][] = $item;
            }
        }

        foreach ($unit as $item) {
            $diagnostic = $this->diagnostics->find($item->diagnosticId());
            if (null === $diagnostic) {
                throw new \DomainException(sprintf('Diagnostic "%s" is missing.', (string) $item->diagnosticId()));
            }
            $quote = $this->prices->calculate($diagnostic, $context);
            $itemTotal = $quote->totalTtc->multiply((string) $item->quantity());
            $item->updatePricing($quote->totalTtc, $zero, $itemTotal, $item->quantity());
            $status = $this->worst($status, $quote->status);
        }

        foreach ($packageGroups as $packageIdStr => $items) {
            $package = $this->packages->find(\Symfony\Component\Uid\Ulid::fromString($packageIdStr));
            if (null === $package) {
                throw new \DomainException(sprintf('Package "%s" is missing.', $packageIdStr));
            }
            $packTotal = $this->packagePrices->packageTotalTtc($package, $context);
            $this->distributePackageTotal($items, $packTotal, $zero);
        }

        $total = $zero;
        foreach ($cart->items() as $item) {
            $total = $total->add($item->total());
        }

        $cart->updateTotals($total, $zero, $zero, $total, $status, $at);
    }

    /**
     * Splits a package total TTC across its cart lines so that line totals sum
     * exactly to the pack price. First lines take floor(share), last line
     * absorbs the rounding remainder.
     *
     * @param list<CartItem> $items
     */
    private function distributePackageTotal(array $items, Money $packTotal, Money $zero): void
    {
        $count = count($items);
        if (0 === $count) {
            return;
        }

        $per = $packTotal->multiply(bcdiv('1', (string) $count, 4));
        $perRounded = new Money($per->amount, $per->currency);

        $distributed = $zero;
        foreach ($items as $index => $item) {
            if ($index === $count - 1) {
                $share = $packTotal->sub($distributed);
            } else {
                $share = $perRounded;
                $distributed = $distributed->add($share);
            }
            $qty = $item->quantity();
            $unit = $qty > 1 ? $share->multiply(bcdiv('1', (string) $qty, 4)) : $share;
            $item->updatePricing($unit, $zero, $share, $qty);
        }
    }

    private function worst(PriceStatus $current, PriceStatus $incoming): PriceStatus
    {
        $rank = [
            PriceStatus::FINAL->value => 0,
            PriceStatus::ESTIMATED->value => 1,
            PriceStatus::PENDING_REVIEW->value => 2,
        ];
        return $rank[$incoming->value] > $rank[$current->value] ? $incoming : $current;
    }
}
