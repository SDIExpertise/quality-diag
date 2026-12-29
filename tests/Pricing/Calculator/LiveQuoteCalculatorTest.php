<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\LiveQuoteCalculator;
use App\Pricing\Entity\PromoCode;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class LiveQuoteCalculatorTest extends TestCase
{
    public function testFourPackablesWithAssainissementHorsPack(): void
    {
        $calc = new LiveQuoteCalculator();

        // 4 packables + Assainissement (hors pack) — surface 70 m² (appartement_large par défaut)
        // packableTotal = standardBundleTotalTtc(4, null) → apartment_large[3] = 320 €
        // nonPackable = 250 €, travel offert (5 items)
        $b = $calc->calculate([
            ['price' => Money::of('70.00'), 'inPack' => true],
            ['price' => Money::of('40.00'), 'inPack' => true],
            ['price' => Money::of('95.00'), 'inPack' => true],
            ['price' => Money::of('15.00'), 'inPack' => true],
            ['price' => Money::of('250.00'), 'inPack' => false],
        ]);

        self::assertSame(5, $b->selectedCount);
        self::assertSame(4, $b->packableCount);
        self::assertSame('320.00', $b->packableSubtotal->amount);
        self::assertSame('570.00', $b->subtotal->amount);  // 320 + 250
        self::assertSame(0, $b->packDiscountRate);
        self::assertSame('0.00', $b->packDiscountAmount->amount);
        self::assertTrue($b->travelOffered);
        self::assertSame('570.00', $b->total->amount);
    }

    public function testThreePackablesAddsTravelFee(): void
    {
        $calc = new LiveQuoteCalculator();

        // 3 packables, surface null → apartment_large → standardBundleTotalTtc(3, null) = 270 €
        // travel non offert (3 < 4) → +60 €
        $b = $calc->calculate([
            ['price' => Money::of('70.00'), 'inPack' => true],
            ['price' => Money::of('40.00'), 'inPack' => true],
            ['price' => Money::of('95.00'), 'inPack' => true],
        ]);

        self::assertSame(3, $b->selectedCount);
        self::assertSame('270.00', $b->packableSubtotal->amount);
        self::assertSame('270.00', $b->subtotal->amount);
        self::assertFalse($b->travelOffered);
        self::assertSame('60.00', $b->travelAmount->amount);
        self::assertSame('330.00', $b->total->amount);
    }

    public function testFivePackablesHorsFlatPrice(): void
    {
        $calc = new LiveQuoteCalculator();

        // 5 packables + Assainissement — no pack discount in new model
        // apartment_large 5 diags = 370 €, nonPackable = 250 €
        $b = $calc->calculate([
            ['price' => Money::of('95.00'), 'inPack' => true],
            ['price' => Money::of('70.00'), 'inPack' => true],
            ['price' => Money::of('65.00'), 'inPack' => true],
            ['price' => Money::of('55.00'), 'inPack' => true],
            ['price' => Money::of('15.00'), 'inPack' => true],
            ['price' => Money::of('250.00'), 'inPack' => false],
        ]);

        self::assertSame(6, $b->selectedCount);
        self::assertSame(5, $b->packableCount);
        self::assertSame(0, $b->packDiscountRate);
        self::assertSame('0.00', $b->packDiscountAmount->amount);
        self::assertSame('370.00', $b->packableSubtotal->amount);
        self::assertSame('620.00', $b->subtotal->amount); // 370 + 250
        self::assertTrue($b->travelOffered);
        self::assertSame('620.00', $b->total->amount);
    }

    public function testPromoCodeAppliedAfterFlatPriceAndTravel(): void
    {
        $calc = new LiveQuoteCalculator();
        $now = new \DateTimeImmutable('2026-06-01');
        $promo = new PromoCode('BIENVENUE10', '-10 %', PromoCode::TYPE_PERCENT, '10', $now);

        // 2 packables, surface null → apartment_large → 230 €
        // travel non offert (2 < 4) → +60 € → beforePromo = 290 €
        // -10 % promo = -29 € → 261 €
        $b = $calc->calculate([
            ['price' => Money::of('100.00'), 'inPack' => true],
            ['price' => Money::of('100.00'), 'inPack' => true],
        ], $promo, $now);

        self::assertSame('29.00', $b->promoDiscount->amount);
        self::assertSame('261.00', $b->total->amount);
    }

    public function testExplicitPropertyTypeHouse(): void
    {
        $calc = new LiveQuoteCalculator();

        // 3 packables, maison 100 m² → house_sm[2] = 300 €, travel offert (< 4 → non offert)
        $b = $calc->calculate([
            ['price' => Money::of('80.00'), 'inPack' => true],
            ['price' => Money::of('80.00'), 'inPack' => true],
            ['price' => Money::of('80.00'), 'inPack' => true],
        ], surface: 100, propertyType: PropertyType::HOUSE);

        self::assertSame('300.00', $b->packableSubtotal->amount);
        self::assertFalse($b->travelOffered);
        self::assertSame('360.00', $b->total->amount); // 300 + 60
    }
}
