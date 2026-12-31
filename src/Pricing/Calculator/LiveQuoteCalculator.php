<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Pricing\Entity\PromoCode;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use App\Zone\Entity\ZoneCommune;

/**
 * Moteur de calcul en direct — grille forfaitaire Liciweb (plancher 170 €) :
 * - Diagnostics packables : forfait bundle par (type bien × surface × nb diags) + majorations Plomb/Termites
 * - ERP : 25,00 € TTC hors pack
 * - Hors pack (Assainissement, Audit, EDL) : prix unitaire propre
 * - Frais de déplacement : inclus dans le tarif (toujours offerts)
 * - Code promo appliqué en dernier
 */
final class LiveQuoteCalculator
{
    public function __construct(
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
    ) {
    }

    /**
     * @param list<array{price: ?Money, inPack: bool, packageIncluded: bool, reference: string}> $selectedItems
     */
    public function calculate(
        array $selectedItems,
        ?PromoCode $promo = null,
        ?\DateTimeImmutable $at = null,
        ?Currency $currency = null,
        ?int $surface = null,
        ?PropertyType $propertyType = null,
        ?ZoneCommune $zone = null,
    ): LiveQuoteBreakdown {
        $currency ??= Currency::eur();
        $zero = Money::of('0', $currency);

        $selectedCount = count($selectedItems);
        $packableCount = 0;
        $nonPackableSubtotal = $zero;
        $hasOnRequest = false;
        $hasPlomb = false;
        $hasTermites = false;
        $packageIncludedItems = [];

        foreach ($selectedItems as $item) {
            if ($item['inPack']) {
                ++$packableCount;
                if ($this->bundlePrices->isPlombCrep($item['reference'])) {
                    $hasPlomb = true;
                }
                if ($this->bundlePrices->isTermites($item['reference'])) {
                    $hasTermites = true;
                }
            } elseif ($item['packageIncluded'] ?? false) {
                // ERP : gratuit si un pack existe (packableCount > 0), sinon prix standalone
                $packageIncludedItems[] = $item;
            } else {
                $price = $item['price'];
                if (null === $price) {
                    $hasOnRequest = true;
                } else {
                    $nonPackableSubtotal = $nonPackableSubtotal->add($price);
                }
            }
        }

        // Résolution ERP après comptage des packables
        foreach ($packageIncludedItems as $item) {
            if ($packableCount === 0) {
                // Aucun pack → ERP facturé au tarif standalone
                $price = $item['price'];
                if (null === $price) {
                    $hasOnRequest = true;
                } else {
                    $nonPackableSubtotal = $nonPackableSubtotal->add($price);
                }
            }
            // packableCount > 0 → ERP compris dans le pack, rien à ajouter
        }

        $packableTotal = $zero;
        if ($packableCount > 0) {
            $flatPrice = $this->bundlePrices->standardBundleTotalTtc($packableCount, $surface, $propertyType, $currency);
            if (null === $flatPrice) {
                $hasOnRequest = true;
            } else {
                $packableTotal = $flatPrice;
                if ($hasPlomb) {
                    $packableTotal = $packableTotal->add(Money::of(BundlePriceCalculator::PLOMB_MAJORATION_TTC, $currency));
                }
                if ($hasTermites) {
                    $packableTotal = $packableTotal->add(Money::of(BundlePriceCalculator::TERMITES_MAJORATION_TTC, $currency));
                }
            }
        }

        $subtotal = $packableTotal->add($nonPackableSubtotal);

        $beforePromo = $subtotal;
        if (bccomp($beforePromo->amount, '0', 2) < 0) {
            $beforePromo = $zero;
        }

        $promoDiscount = $zero;
        if (null !== $promo && null !== $at && $promo->isUsableAt($at, $beforePromo)) {
            $promoDiscount = $promo->computeDiscount($beforePromo);
        }

        $total = $beforePromo->sub($promoDiscount);
        if (bccomp($total->amount, '0', 2) < 0) {
            $total = $zero;
        }

        return new LiveQuoteBreakdown(
            selectedCount: $selectedCount,
            packableCount: $packableCount,
            subtotal: $subtotal,
            packableSubtotal: $packableTotal,
            packDiscountRate: 0,
            packDiscountAmount: $zero,
            travelAmount: $zero,
            travelOffered: true,
            promoDiscount: $promoDiscount,
            total: $total,
            hasOnRequest: $hasOnRequest,
        );
    }
}
