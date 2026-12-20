<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\BundlePriceCalculator;
use App\Property\Enum\PropertyType;
use PHPUnit\Framework\TestCase;

final class BundlePriceCalculatorTest extends TestCase
{
    public function testFormulaGridMatchesSdiTariffForAllSurfaceTiers(): void
    {
        $calc = new BundlePriceCalculator();

        // 0–110 m² (T1–T3) : 170 / 190 / 210
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 70)->amount);
        self::assertSame('190.00', $calc->standardBundleTotalTtc(2, 70)->amount);
        self::assertSame('210.00', $calc->standardBundleTotalTtc(3, 70)->amount);

        // 111–220 m² (T4–T6) : 200 / 230 / 260
        self::assertSame('200.00', $calc->standardBundleTotalTtc(1, 150)->amount);
        self::assertSame('230.00', $calc->standardBundleTotalTtc(2, 150)->amount);
        self::assertSame('260.00', $calc->standardBundleTotalTtc(3, 150)->amount);

        // 221+ m² (T7) : 230 / 260 / 290
        self::assertSame('230.00', $calc->standardBundleTotalTtc(1, 240)->amount);
        self::assertSame('260.00', $calc->standardBundleTotalTtc(2, 240)->amount);
        self::assertSame('290.00', $calc->standardBundleTotalTtc(3, 240)->amount);
    }

    public function testExcludedDiagnosticsStayOutOfBundle(): void
    {
        $calc = new BundlePriceCalculator();

        self::assertTrue($calc->isExcludedReference('ASSAINISSEMENT'));
        self::assertTrue($calc->isExcludedReference('AUDIT-ENERGETIQUE'));
        self::assertTrue($calc->isExcludedReference('ETAT-DES-LIEUX'));
        self::assertFalse($calc->isExcludedReference('DPE'));
        self::assertFalse($calc->isExcludedReference('ELECTRICITE'));
    }

    public function testSdiProdAssainissementAndPackDiscountRules(): void
    {
        $calc = new BundlePriceCalculator();

        // Barème SDI prod `assainissement_price`
        self::assertSame('210.00', $calc->assainissementPriceTtc(PropertyType::APARTMENT, 45)?->amount);
        self::assertSame('250.00', $calc->assainissementPriceTtc(PropertyType::HOUSE, 120)?->amount);
        self::assertNull($calc->assainissementPriceTtc(PropertyType::HOUSE, 180));

        // Paliers remise pack & déplacement offert (prod `Quote.php`)
        self::assertFalse($calc->isTravelOffered(3));
        self::assertTrue($calc->isTravelOffered(4));
        self::assertSame(0, $calc->packDiscountRate(4));
        self::assertSame(10, $calc->packDiscountRate(5));
        self::assertSame(15, $calc->packDiscountRate(6));
        self::assertSame(20, $calc->packDiscountRate(7));
    }
}
