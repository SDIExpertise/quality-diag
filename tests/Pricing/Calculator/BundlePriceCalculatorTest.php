<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Pricing\Calculator\BundlePriceCalculator;
use App\Property\Enum\PropertyType;
use App\Qualification\Service\CityZoneResolver;
use PHPUnit\Framework\TestCase;

final class BundlePriceCalculatorTest extends TestCase
{
    public function testLiciwebGridAppartement(): void
    {
        $calc = new BundlePriceCalculator();

        // Appartement < 60 m² : [170, 210, 250, 310, 350, 400, 450]
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 50, PropertyType::APARTMENT)?->amount);
        self::assertSame('210.00', $calc->standardBundleTotalTtc(2, 50, PropertyType::APARTMENT)?->amount);
        self::assertSame('250.00', $calc->standardBundleTotalTtc(3, 50, PropertyType::APARTMENT)?->amount);
        self::assertSame('310.00', $calc->standardBundleTotalTtc(4, 50, PropertyType::APARTMENT)?->amount);
        self::assertSame('450.00', $calc->standardBundleTotalTtc(7, 50, PropertyType::APARTMENT)?->amount);
        self::assertSame('450.00', $calc->standardBundleTotalTtc(9, 50, PropertyType::APARTMENT)?->amount); // cap à 7

        // Appartement ≥ 60 m² : [170, 230, 270, 320, 370, 420, 470]
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 70, PropertyType::APARTMENT)?->amount);
        self::assertSame('230.00', $calc->standardBundleTotalTtc(2, 70, PropertyType::APARTMENT)?->amount);
        self::assertSame('470.00', $calc->standardBundleTotalTtc(7, 70, PropertyType::APARTMENT)?->amount);
    }

    public function testLiciwebGridMaison(): void
    {
        $calc = new BundlePriceCalculator();

        // Maison < 70 m² : [170, 230, 270, 320, 370, 420, 450]
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 65, PropertyType::HOUSE)?->amount);
        self::assertSame('450.00', $calc->standardBundleTotalTtc(7, 65, PropertyType::HOUSE)?->amount);

        // Maison 71–120 m² : [190, 260, 300, 350, 400, 450, 480]
        self::assertSame('190.00', $calc->standardBundleTotalTtc(1, 100, PropertyType::HOUSE)?->amount);
        self::assertSame('480.00', $calc->standardBundleTotalTtc(7, 100, PropertyType::HOUSE)?->amount);

        // Maison 121–150 m² : [220, 290, 330, 380, 430, 480, 510]
        self::assertSame('220.00', $calc->standardBundleTotalTtc(1, 140, PropertyType::HOUSE)?->amount);
        self::assertSame('510.00', $calc->standardBundleTotalTtc(7, 140, PropertyType::HOUSE)?->amount);

        // Maison > 150 m² → sur devis
        self::assertNull($calc->standardBundleTotalTtc(1, 200, PropertyType::HOUSE));
        self::assertNull($calc->standardBundleTotalTtc(3, 180, PropertyType::HOUSE));
    }

    public function testFallbackWithoutPropertyType(): void
    {
        $calc = new BundlePriceCalculator();

        // Sans type → fallback appartement (surface < 60 → small, sinon large)
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 50)?->amount);  // apartment_small
        self::assertSame('170.00', $calc->standardBundleTotalTtc(1, 70)?->amount);  // apartment_large
        self::assertSame('230.00', $calc->standardBundleTotalTtc(2, 70)?->amount);  // apartment_large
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

    public function testSdiProdAssainissementAndTravelRules(): void
    {
        $calc = new BundlePriceCalculator();

        // Barème SDI prod `assainissement_price`
        self::assertSame('210.00', $calc->assainissementPriceTtc(PropertyType::APARTMENT, 45)?->amount);
        self::assertSame('250.00', $calc->assainissementPriceTtc(PropertyType::HOUSE, 120)?->amount);
        self::assertNull($calc->assainissementPriceTtc(PropertyType::HOUSE, 180));

        // Déplacement offert
        self::assertFalse($calc->isTravelOffered(3));
        self::assertTrue($calc->isTravelOffered(4));
    }

    public function testAuditEnergetiqueAndEtatDesLieuxTariffsAndCityZones(): void
    {
        $calc = new BundlePriceCalculator();

        // Audit énergétique (barème officiel)
        self::assertSame('600.00', $calc->auditEnergetiquePriceTtc(70)?->amount);
        self::assertSame('700.00', $calc->auditEnergetiquePriceTtc(120)?->amount);
        self::assertSame('900.00', $calc->auditEnergetiquePriceTtc(160)?->amount);
        self::assertSame('1100.00', $calc->auditEnergetiquePriceTtc(210)?->amount);
        self::assertSame('1450.00', $calc->auditEnergetiquePriceTtc(300)?->amount);
        self::assertNull($calc->auditEnergetiquePriceTtc(350));

        // État des lieux (Non meublé / Meublé)
        self::assertSame('160.00', $calc->etatDesLieuxPriceTtc(25, false)?->amount);
        self::assertSame('200.00', $calc->etatDesLieuxPriceTtc(25, true)?->amount);
        self::assertSame('190.00', $calc->etatDesLieuxPriceTtc(70, false)?->amount);
        self::assertSame('270.00', $calc->etatDesLieuxPriceTtc(70, true)?->amount);
        self::assertSame('390.00', $calc->etatDesLieuxPriceTtc(290, false)?->amount);
        self::assertSame('720.00', $calc->etatDesLieuxPriceTtc(290, true)?->amount);
        self::assertNull($calc->etatDesLieuxPriceTtc(310, false));

        // Zones termites (source SDI prod)
        $zones = new CityZoneResolver();
        self::assertTrue($zones->isTermitesZone('75001'));
        self::assertFalse($zones->isTermitesZone('77700'));
    }
}
