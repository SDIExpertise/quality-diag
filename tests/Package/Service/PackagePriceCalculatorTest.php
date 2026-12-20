<?php

declare(strict_types=1);

namespace App\Tests\Package\Service;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Entity\DiagnosticPackageItem;
use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Service\PackagePriceCalculator;
use App\Pricing\Calculator\DiscountCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Calculator\VatCalculator;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Repository\PricingRuleRepository;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class PackagePriceCalculatorTest extends TestCase
{
    public function testFixedPackageReturnsConfiguredAmount(): void
    {
        $package = new DiagnosticPackage(
            name: 'Pack vente appart',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: '299.00',
            fixedPriceCurrency: 'EUR',
        );

        $calc = new PackagePriceCalculator(
            $this->createStub(DiagnosticPackageItemRepository::class),
            $this->createStub(DiagnosticRepository::class),
            $this->makePriceCalculator('100.00'),
        );

        $total = $calc->packageTotalTtc($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('299.00', $total->amount);
        self::assertSame('EUR', $total->currency->code);
    }

    public function testSumWithPercentDiscountAppliesReduction(): void
    {
        // 1 × 120.00 (ttc) + 2 × 120.00 = 360.00, −10% = 324.00
        $diag1 = $this->makeDiagnostic();
        $diag2 = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack location',
            description: '',
            projectType: ProjectType::RENTAL,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            discountRules: ['type' => 'percent', 'value' => '10'],
        );

        $items = $this->createStub(DiagnosticPackageItemRepository::class);
        $items->method('findByPackage')->willReturn([
            new DiagnosticPackageItem($package, $diag1->id()),
            new DiagnosticPackageItem($package, $diag2->id(), quantity: 2),
        ]);

        $diagnostics = $this->createStub(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturnOnConsecutiveCalls($diag1, $diag2);

        $calc = new PackagePriceCalculator($items, $diagnostics, $this->makePriceCalculator('100.00'));
        $total = $calc->packageTotalTtc($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('324.00', $total->amount);
    }

    public function testSumWithAmountDiscountSubtractsAmount(): void
    {
        // 3 × 120 = 360, −50 = 310
        $diag = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack maison',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            discountRules: ['type' => 'amount', 'value' => '50.00'],
        );

        $items = $this->createStub(DiagnosticPackageItemRepository::class);
        $items->method('findByPackage')->willReturn([
            new DiagnosticPackageItem($package, $diag->id(), quantity: 3),
        ]);
        $diagnostics = $this->createStub(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturn($diag);

        $calc = new PackagePriceCalculator($items, $diagnostics, $this->makePriceCalculator('100.00'));
        $total = $calc->packageTotalTtc($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('310.00', $total->amount);
    }

    public function testDiscountNeverProducesNegativeTotal(): void
    {
        $diag = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::OTHER,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            discountRules: ['type' => 'amount', 'value' => '1000.00'],
        );

        $items = $this->createStub(DiagnosticPackageItemRepository::class);
        $items->method('findByPackage')->willReturn([
            new DiagnosticPackageItem($package, $diag->id()),
        ]);
        $diagnostics = $this->createStub(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturn($diag);

        $calc = new PackagePriceCalculator($items, $diagnostics, $this->makePriceCalculator('100.00'));
        $total = $calc->packageTotalTtc($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('0.00', $total->amount);
    }

    public function testMissingDiagnosticThrows(): void
    {
        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::OTHER,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
        $items = $this->createStub(DiagnosticPackageItemRepository::class);
        $items->method('findByPackage')->willReturn([
            new DiagnosticPackageItem($package, new Ulid()),
        ]);
        $diagnostics = $this->createStub(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturn(null);

        $calc = new PackagePriceCalculator($items, $diagnostics, $this->makePriceCalculator('100.00'));

        $this->expectException(\DomainException::class);
        $this->expectExceptionMessageMatches('/missing/');

        $calc->packageTotalTtc($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));
    }

    private function makeDiagnostic(): Diagnostic
    {
        return new Diagnostic(
            reference: 'ref'.bin2hex(random_bytes(3)),
            name: 'Diag',
            description: '',
            category: DiagnosticCategory::DPE,
            durationMinutes: 60,
            eligibilityMetadata: [],
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    private function makePriceCalculator(string $flatHt): PriceCalculator
    {
        $rule = new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => $flatHt],
            effectiveFrom: new \DateTimeImmutable('2020-01-01'),
        );
        $rules = $this->createStub(PricingRuleRepository::class);
        $rules->method('findApplicable')->willReturn($rule);

        return new PriceCalculator($rules, new VatCalculator(), new DiscountCalculator());
    }
}
