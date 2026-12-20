<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\LiveQuoteCalculator;
use App\Pricing\Entity\PromoCode;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;

final class LiveQuoteCalculatorTest extends TestCase
{
    public function testSdiScenarioFiveItemsWithAssainissementOutOfPack(): void
    {
        $calc = new LiveQuoteCalculator();

        // Capture 2 SDI prod : Amiante 70 + Termites 40 + DPE 95 + ERP 15 + Assainissement 250 (hors pack)
        $b = $calc->calculate([
            ['price' => Money::of('70.00'), 'inPack' => true],
            ['price' => Money::of('40.00'), 'inPack' => true],
            ['price' => Money::of('95.00'), 'inPack' => true],
            ['price' => Money::of('15.00'), 'inPack' => true],
            ['price' => Money::of('250.00'), 'inPack' => false],
        ]);

        self::assertSame(5, $b->selectedCount);
        self::assertSame(4, $b->packableCount);
        self::assertSame('470.00', $b->subtotal->amount);
        self::assertSame('220.00', $b->packableSubtotal->amount);
        self::assertSame(0, $b->packDiscountRate); // 4 packables < 5
        self::assertTrue($b->travelOffered); // 5 items > 3
        self::assertSame('0.00', $b->travelAmount->amount);
        self::assertSame('470.00', $b->total->amount);
    }

    public function testSdiScenarioThreeItemsAddsTravelFee(): void
    {
        $calc = new LiveQuoteCalculator();

        // Capture 3 SDI prod : Amiante 70 + Termites 40 + DPE 95 (ERP et Assainissement décochés)
        $b = $calc->calculate([
            ['price' => Money::of('70.00'), 'inPack' => true],
            ['price' => Money::of('40.00'), 'inPack' => true],
            ['price' => Money::of('95.00'), 'inPack' => true],
        ]);

        self::assertSame(3, $b->selectedCount);
        self::assertSame('205.00', $b->subtotal->amount);
        self::assertFalse($b->travelOffered);
        self::assertSame('60.00', $b->travelAmount->amount);
        self::assertSame('265.00', $b->total->amount);
    }

    public function testPackDiscountAppliesOnlyToPackableItemsNotAssainissement(): void
    {
        $calc = new LiveQuoteCalculator();

        // 5 packables (total 300 €) + Assainissement hors pack (250 €) -> -10 % sur 300 € = -30 €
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
        self::assertSame(10, $b->packDiscountRate);
        self::assertSame('30.00', $b->packDiscountAmount->amount);
        self::assertTrue($b->travelOffered);
        self::assertSame('520.00', $b->total->amount); // 550 - 30
    }

    public function testPromoCodeStacksAfterPackDiscount(): void
    {
        $calc = new LiveQuoteCalculator();
        $now = new \DateTimeImmutable('2026-06-01');
        $promo = new PromoCode('BIENVENUE10', '-10 %', PromoCode::TYPE_PERCENT, '10', $now);

        $b = $calc->calculate([
            ['price' => Money::of('100.00'), 'inPack' => true],
            ['price' => Money::of('100.00'), 'inPack' => true],
        ], $promo, $now);

        // 200 + 60 déplacement = 260 ; -10 % promo = -26 -> 234.00
        self::assertSame('26.00', $b->promoDiscount->amount);
        self::assertSame('234.00', $b->total->amount);
    }
}
