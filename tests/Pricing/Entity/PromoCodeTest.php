<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Entity;

use App\Pricing\Entity\PromoCode;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class PromoCodeTest extends TestCase
{
    public function testPercentAndFixedDiscountsAndMinOrderGuard(): void
    {
        $now = new \DateTimeImmutable('2026-12-20 12:00:00');

        $pct = new PromoCode('bienvenue10', 'Bienvenue -10 %', PromoCode::TYPE_PERCENT, '10', $now);
        self::assertSame('BIENVENUE10', $pct->code());
        self::assertTrue($pct->isUsableAt($now, Money::of('200.00')));
        self::assertSame('20.00', $pct->computeDiscount(Money::of('200.00'))->amount);

        $fixed = new PromoCode('PROMO20', 'Remise 20 €', PromoCode::TYPE_FIXED, '20.00', $now);
        $fixed->setMinOrderTtc('100.00');
        self::assertFalse($fixed->isUsableAt($now, Money::of('80.00')));
        self::assertTrue($fixed->isUsableAt($now, Money::of('120.00')));
        self::assertSame('20.00', $fixed->computeDiscount(Money::of('120.00'))->amount);

        // Ne dépasse jamais le sous-total
        self::assertSame('15.00', $fixed->computeDiscount(Money::of('15.00'))->amount);
    }
}
