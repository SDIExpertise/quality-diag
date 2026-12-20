<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Pricing\Enum\PriceStatus;
use App\Shared\Money\Money;

final class PriceQuote
{
    /**
     * @param list<string> $breakdown
     */
    public function __construct(
        public readonly Money $subtotalHt,
        public readonly Money $discountHt,
        public readonly Money $vat,
        public readonly Money $totalTtc,
        public readonly PriceStatus $status,
        public readonly string $ruleVersion,
        public readonly array $breakdown,
    ) {
    }
}
