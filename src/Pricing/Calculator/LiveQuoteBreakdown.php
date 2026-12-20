<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Shared\Money\Money;

/**
 * Résultat détaillé du calcul en direct d'un devis étape 2 (modèle SDI prod).
 */
final readonly class LiveQuoteBreakdown
{
    public function __construct(
        public int $selectedCount,
        public int $packableCount,
        public Money $subtotal,
        public Money $packableSubtotal,
        public int $packDiscountRate,
        public Money $packDiscountAmount,
        public Money $travelAmount,
        public bool $travelOffered,
        public Money $promoDiscount,
        public Money $total,
        public bool $hasOnRequest,
    ) {
    }
}
