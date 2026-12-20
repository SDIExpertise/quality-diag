<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Pricing\Entity\PromoCode;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

/**
 * Moteur de calcul en direct de l'étape 2 — aligné sur `prod/src/Tunnel/Quote.php` :
 * - Sous-total = somme des prix unitaires des diagnostics cochés
 * - Remise pack (10 % dès 5, 15 % dès 6, 20 % dès 7+) appliquée UNIQUEMENT sur les diagnostics packables (hors Assainissement/Audit/EDL)
 * - Frais de déplacement : 60,00 € TTC si <= 3 diagnostics cochés, offerts dès 4 diagnostics cochés (> 3)
 * - Code promo appliqué en plus si valide
 * - Total = (Sous-total + Frais déplacement) - Remise pack - Code promo
 */
final class LiveQuoteCalculator
{
    public const string TRAVEL_FEE_TTC = '60.00';

    public const int TRAVEL_FREE_MIN_ITEMS = 4;

    public const int DISCOUNT_PACK_LEVEL_1_ITEMS = 5;
    public const int DISCOUNT_PACK_LEVEL_2_ITEMS = 6;
    public const int DISCOUNT_PACK_LEVEL_3_ITEMS = 7;

    public const int DISCOUNT_PACK_LEVEL_1_RATE = 10;
    public const int DISCOUNT_PACK_LEVEL_2_RATE = 15;
    public const int DISCOUNT_PACK_LEVEL_3_RATE = 20;

    /**
     * @param list<array{price: ?Money, inPack: bool}> $selectedItems
     */
    public function calculate(
        array $selectedItems,
        ?PromoCode $promo = null,
        ?\DateTimeImmutable $at = null,
        ?Currency $currency = null,
        ?int $surface = null,
    ): LiveQuoteBreakdown {
        $currency ??= Currency::eur();
        $zero = Money::of('0', $currency);

        $selectedCount = count($selectedItems);
        $packableCount = 0;
        $subtotal = $zero;
        $packableSubtotal = $zero;
        $hasOnRequest = false;

        foreach ($selectedItems as $item) {
            if ($item['inPack']) {
                ++$packableCount;
            }
            $price = $item['price'];
            if (null === $price) {
                $hasOnRequest = true;
                continue;
            }
            $subtotal = $subtotal->add($price);
            if ($item['inPack']) {
                $packableSubtotal = $packableSubtotal->add($price);
            }
        }

        // Prestation unique standard (ex. DPE seul, Amiante seul…) : forfait unitaire tout compris (déplacement inclus)
        // aligné sur le barème des fiches diagnostics (170 € / 200 € / 230 € selon surface).
        $isSingleUnitForfait = (1 === $selectedCount && 1 === $packableCount && !$hasOnRequest);
        if ($isSingleUnitForfait) {
            $unitForfait = (new BundlePriceCalculator())->standardBundleTotalTtc(1, $surface, null, null, false, $currency);
            $subtotal = $unitForfait;
            $packableSubtotal = $unitForfait;
        }

        $travelOffered = 0 === $selectedCount || $isSingleUnitForfait || $selectedCount >= self::TRAVEL_FREE_MIN_ITEMS;
        $travelAmount = $travelOffered ? $zero : Money::of(self::TRAVEL_FEE_TTC, $currency);

        $packDiscountRate = $this->packDiscountRate($packableCount);
        $packDiscountAmount = $packDiscountRate > 0
            ? $packableSubtotal->multiply(bcdiv((string) $packDiscountRate, '100', 4))
            : $zero;

        $beforePromo = $subtotal->add($travelAmount)->sub($packDiscountAmount);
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
            packableSubtotal: $packableSubtotal,
            packDiscountRate: $packDiscountRate,
            packDiscountAmount: $packDiscountAmount,
            travelAmount: $travelAmount,
            travelOffered: $travelOffered,
            promoDiscount: $promoDiscount,
            total: $total,
            hasOnRequest: $hasOnRequest,
        );
    }

    public function packDiscountRate(int $packableCount): int
    {
        if ($packableCount >= self::DISCOUNT_PACK_LEVEL_3_ITEMS) {
            return self::DISCOUNT_PACK_LEVEL_3_RATE;
        }
        if ($packableCount >= self::DISCOUNT_PACK_LEVEL_2_ITEMS) {
            return self::DISCOUNT_PACK_LEVEL_2_RATE;
        }
        if ($packableCount >= self::DISCOUNT_PACK_LEVEL_1_ITEMS) {
            return self::DISCOUNT_PACK_LEVEL_1_RATE;
        }

        return 0;
    }
}
