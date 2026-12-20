<?php

declare(strict_types=1);

namespace App\Cart\Service;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Diagnostic\Entity\Diagnostic;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Service\PackagePriceCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Shared\Money\Money;
use Symfony\Component\Uid\Ulid;

final class CartManager
{
    public function __construct(
        private readonly PriceCalculator $prices,
        private readonly PackagePriceCalculator $packagePrices,
        private readonly AntiDuplicateResolver $antiDuplicate,
        private readonly CartRecalculator $recalculator,
    ) {
    }

    public function addDiagnostic(Cart $cart, Diagnostic $diagnostic, PricingContext $context, int $quantity = 1): CartItem
    {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('Quantity must be at least 1.');
        }

        $existing = $this->findUnitItem($cart, $diagnostic->id());
        $zero = Money::of('0', $cart->currency());

        if (null !== $existing) {
            $newQty = $existing->quantity() + $quantity;
            $quote = $this->prices->calculate($diagnostic, $context);
            $total = $quote->totalTtc->multiply((string) $newQty);
            $existing->updatePricing($quote->totalTtc, $zero, $total, $newQty);
            $this->finalize($cart, $context);
            return $existing;
        }

        $quote = $this->prices->calculate($diagnostic, $context);
        $total = $quote->totalTtc->multiply((string) $quantity);
        $item = new CartItem(
            cart: $cart,
            diagnosticId: $diagnostic->id(),
            sourceType: CartItemSource::UNIT,
            label: $diagnostic->name(),
            quantity: $quantity,
            unitPrice: $quote->totalTtc,
            discount: $zero,
            total: $total,
        );
        $cart->addItem($item);

        $this->finalize($cart, $context);
        return $item;
    }

    public function removeDiagnostic(Cart $cart, Ulid $diagnosticId): void
    {
        $removed = false;
        foreach ($cart->items() as $item) {
            if (CartItemSource::UNIT === $item->sourceType()
                && $item->diagnosticId()->equals($diagnosticId)
            ) {
                $cart->removeItem($item);
                $removed = true;
                break;
            }
        }
        if ($removed) {
            $this->finalize($cart, null);
        }
    }

    public function addPackage(Cart $cart, DiagnosticPackage $package, PricingContext $context): void
    {
        $this->removePackage($cart, $package->id(), skipFinalize: true);

        $lines = $this->packagePrices->resolveLines($package);
        if ([] === $lines) {
            return;
        }

        $packTotal = $this->packagePrices->packageTotalTtc($package, $context);
        $zero = Money::of('0', $cart->currency());

        $count = count($lines);
        $per = $packTotal->multiply(bcdiv('1', (string) $count, 4));
        $distributed = $zero;

        foreach ($lines as $index => [$diagnostic, $packageItem]) {
            if ($index === $count - 1) {
                $share = $packTotal->sub($distributed);
            } else {
                $share = $per;
                $distributed = $distributed->add($share);
            }
            $qty = $packageItem->quantity();
            $unit = $qty > 1 ? $share->multiply(bcdiv('1', (string) $qty, 4)) : $share;

            $cart->addItem(new CartItem(
                cart: $cart,
                diagnosticId: $diagnostic->id(),
                sourceType: CartItemSource::PACKAGE,
                label: sprintf('%s — %s', $package->name(), $diagnostic->name()),
                quantity: $qty,
                unitPrice: $unit,
                discount: $zero,
                total: $share,
                packageId: $package->id(),
            ));
        }

        $this->finalize($cart, $context);
    }

    public function removePackage(Cart $cart, Ulid $packageId, bool $skipFinalize = false): void
    {
        $removed = false;
        foreach ($cart->items() as $item) {
            if (CartItemSource::PACKAGE !== $item->sourceType()) {
                continue;
            }
            $pid = $item->packageId();
            if (null !== $pid && $pid->equals($packageId)) {
                $cart->removeItem($item);
                $removed = true;
            }
        }
        if ($removed && !$skipFinalize) {
            $this->finalize($cart, null);
        }
    }

    public function recalculate(Cart $cart, PricingContext $context): void
    {
        $this->finalize($cart, $context);
    }

    private function finalize(Cart $cart, ?PricingContext $context): void
    {
        $this->antiDuplicate->resolve($cart);
        if (null !== $context) {
            $this->recalculator->recalculate($cart, $context, new \DateTimeImmutable());
        } else {
            $zero = Money::of('0', $cart->currency());
            $total = $zero;
            foreach ($cart->items() as $item) {
                $total = $total->add($item->total());
            }
            $cart->updateTotals($total, $zero, $zero, $total, $cart->pricingStatus(), new \DateTimeImmutable());
        }
    }

    private function findUnitItem(Cart $cart, Ulid $diagnosticId): ?CartItem
    {
        foreach ($cart->items() as $item) {
            if (CartItemSource::UNIT === $item->sourceType()
                && $item->diagnosticId()->equals($diagnosticId)
            ) {
                return $item;
            }
        }
        return null;
    }
}
