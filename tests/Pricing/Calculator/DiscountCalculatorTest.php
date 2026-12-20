<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\DiscountCalculator;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class DiscountCalculatorTest extends TestCase
{
    public function testOnlinePaymentDiscountIsFivePercent(): void
    {
        $d = new DiscountCalculator();

        self::assertSame('5.00', $d->onlinePayment(Money::of('100'), true)->amount);
    }

    public function testNoDiscountWhenIneligible(): void
    {
        $d = new DiscountCalculator();

        self::assertSame('0.00', $d->onlinePayment(Money::of('100'), false)->amount);
    }

    public function testCustomRate(): void
    {
        $d = new DiscountCalculator('0.10');

        self::assertSame('10.00', $d->onlinePayment(Money::of('100'), true)->amount);
    }
}
