<?php

declare(strict_types=1);

namespace App\Tests\Package\Entity;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Enum\PackagePricingMode;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;

final class DiagnosticPackageTest extends TestCase
{
    public function testFixedPackageRequiresAmountAndCurrency(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessageMatches('/FIXED pricing mode/');

        new DiagnosticPackage(
            name: 'Pack vente appartement',
            description: 'Pack vente',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 10,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    public function testFixedPackageRejectsInvalidAmount(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessageMatches('/Invalid fixedPriceAmount/');

        new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: 'abc',
            fixedPriceCurrency: 'EUR',
        );
    }

    public function testSumWithDiscountPackageAcceptsNoFixedPrice(): void
    {
        $package = new DiagnosticPackage(
            name: 'Pack locatif',
            description: 'Location',
            projectType: ProjectType::RENTAL,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 5,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            discountRules: ['type' => 'percent', 'value' => '10'],
        );

        self::assertSame(PackagePricingMode::SUM_WITH_DISCOUNT, $package->pricingMode());
        self::assertSame(['type' => 'percent', 'value' => '10'], $package->discountRules());
        self::assertTrue($package->isActive());
    }

    public function testBlankNameIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        new DiagnosticPackage(
            name: '   ',
            description: '',
            projectType: ProjectType::OTHER,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    public function testNegativePriorityIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::OTHER,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: -1,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    public function testInvalidValidityWindowIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessageMatches('/validTo/');

        new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::OTHER,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            validFrom: new \DateTimeImmutable('2026-06-01'),
            validTo: new \DateTimeImmutable('2026-03-01'),
        );
    }

    public function testIsEffectiveAtRespectsValidityWindowAndActiveFlag(): void
    {
        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            validFrom: new \DateTimeImmutable('2026-02-01'),
            validTo: new \DateTimeImmutable('2026-05-01'),
        );

        self::assertFalse($package->isEffectiveAt(new \DateTimeImmutable('2026-01-15')));
        self::assertTrue($package->isEffectiveAt(new \DateTimeImmutable('2026-03-01')));
        self::assertFalse($package->isEffectiveAt(new \DateTimeImmutable('2026-05-01')));

        $package->deactivate(new \DateTimeImmutable('2026-03-02'));
        self::assertFalse($package->isEffectiveAt(new \DateTimeImmutable('2026-03-15')));
    }
}
