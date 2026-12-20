<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\VatCalculator;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class VatCalculatorTest extends TestCase
{
    public function testDefaultRateIs20Percent(): void
    {
        $vat = new VatCalculator();

        self::assertSame('20.00', $vat->compute(Money::of('100'))->amount);
    }

    public function testCustomRate(): void
    {
        $vat = new VatCalculator();

        self::assertSame('5.50', $vat->compute(Money::of('100'), '0.055')->amount);
    }

    public function testInvalidRateIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new VatCalculator('abc');
    }
}
