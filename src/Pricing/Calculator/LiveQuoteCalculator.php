<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Pricing\Entity\PromoCode;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use App\Zone\Entity\ZoneCommune;
use App\Zone\Enum\ZoneStatus;
use App\Zone\Service\ZoneCommuneService;

/**
 * Moteur de calcul en direct — grille forfaitaire Liciweb (+20 €, plancher 170 €) :
 * - Prix packables = forfait plat BundlePriceCalculator (nb diags × surface × type de bien)
 * - Hors pack (Assainissement, Audit, EDL) = prix unitaire propre
 * - Frais de déplacement : 60,00 € TTC si < 4 diagnostics, offerts dès 4
 * - Code promo appliqué après tout le reste
 * - Total = Forfait pack + Hors pack + Frais déplacement − Code promo
 */
final class LiveQuoteCalculator
{
    public const string TRAVEL_FEE_TTC = '60.00';

    public const int TRAVEL_FREE_MIN_ITEMS = 4;

    public function __construct(
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
        private readonly ?ZoneCommuneService $zoneCommuneService = null,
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
        $packableCount = 0;
        $nonPackableSubtotal = $zero;
        $hasOnRequest = false;

        foreach ($selectedItems as $item) {
            if ($item['inPack']) {
                ++$packableCount;
            } else {
                $price = $item['price'];
                if (null === $price) {
                    $hasOnRequest = true;
                } else {
                    $nonPackableSubtotal = $nonPackableSubtotal->add($price);
                }
            }
        }

        $packableTotal = $zero;
        if ($packableCount > 0) {
            $flatPrice = $this->bundlePrices->standardBundleTotalTtc($packableCount, $surface, $propertyType, $currency);
            if (null === $flatPrice) {
                $hasOnRequest = true;
            } else {
                $packableTotal = $flatPrice;
            }
        }

        $subtotal = $packableTotal->add($nonPackableSubtotal);

        $travelOffered = 0 === $selectedCount || $selectedCount >= self::TRAVEL_FREE_MIN_ITEMS;
        $baseTravelAmount = $travelOffered ? $zero : Money::of(self::TRAVEL_FEE_TTC, $currency);

        // Supplément de déplacement si la commune est en zone "Supplément"
        $zoneSupplementAmount = $zero;
        if ($zone !== null && $zone->zoneStatus === ZoneStatus::Supplement && $this->zoneCommuneService !== null) {
            $zoneSupplementAmount = $this->zoneCommuneService->resolveSupplementEur($zone);
        }

        $travelAmount = $baseTravelAmount->add($zoneSupplementAmount);

        $beforePromo = $subtotal->add($travelAmount);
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
            travelAmount: $travelAmount,
            travelOffered: $travelOffered,
            promoDiscount: $promoDiscount,
            total: $total,
            hasOnRequest: $hasOnRequest,
        );
    }
}
