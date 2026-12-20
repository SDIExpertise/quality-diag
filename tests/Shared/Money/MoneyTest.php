<?php

declare(strict_types=1);

namespace App\Tests\Shared\Money;

use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class MoneyTest extends TestCase
{
    public function testAddKeepsPrecision(): void
    {
        $a = Money::of('10.10');
        $b = Money::of('0.20');

        self::assertSame('10.30', $a->add($b)->amount);
    }

    public function testSubProducesExactResult(): void
    {
        $a = Money::of('0.30');
        $b = Money::of('0.10');

        self::assertSame('0.20', $a->sub($b)->amount);
    }

    public function testMultiplyRoundsToTwoDecimals(): void
    {
        $price = Money::of('19.99');

        self::assertSame('39.98', $price->multiply('2')->amount);
    }

    public function testEqualsDetectsCurrencyMismatch(): void
    {
        $eur = Money::of('10.00', Currency::eur());
        $usd = new Money('10.00', new Currency('USD'));

        self::assertFalse($eur->equals($usd));
    }

    public function testMixedCurrencyAdditionThrows(): void
    {
        $eur = Money::of('10.00');
        $usd = new Money('10.00', new Currency('USD'));

        $this->expectException(\DomainException::class);
        $eur->add($usd);
    }

    public function testInvalidAmountThrows(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        Money::of('ten');
    }
}
