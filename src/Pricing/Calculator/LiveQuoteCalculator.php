<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Pricing\Entity\PromoCode;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use App\Zone\Entity\ZoneCommune;

/**
 * Moteur de calcul en direct — tarification unitaire :
 * - Diagnostics packables : 170,00 € TTC chacun
 * - ERP : 15,00 € TTC (géré comme hors-pack par BundlePriceCalculator)
 * - Hors pack (Assainissement, Audit, EDL) : prix unitaire propre
 * - Frais de déplacement : inclus dans le tarif (toujours offerts)
 * - Code promo appliqué en dernier
 */
final class LiveQuoteCalculator
{
    public const string UNIT_PRICE_TTC = '170.00';

    public function __construct(
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
    ) {
    }

    /**
     * @param list<array{price: ?Money, inPack: bool}> $selectedItems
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
        $subtotal = $zero;
        $hasOnRequest = false;

        foreach ($selectedItems as $item) {
            if ($item['inPack']) {
                $subtotal = $subtotal->add(Money::of(self::UNIT_PRICE_TTC, $currency));
            } else {
                $price = $item['price'];
                if (null === $price) {
                    $hasOnRequest = true;
                } else {
                    $subtotal = $subtotal->add($price);
                }
            }
        }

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
            packableCount: 0,
            subtotal: $subtotal,
            packableSubtotal: $zero,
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
