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
use App\Package\Service\PackageComparator;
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

final class PackageComparatorTest extends TestCase
{
    public function testEconomyIsPositiveWhenPackageIsCheaper(): void
    {
        // 2 items × 120.00 TTC = 240.00 unit total ; package fixed 150.00 → economy 90.00
        [$comparator, $package] = $this->makeComparator(
            fixedPrice: '150.00',
            items: 2,
        );

        $result = $comparator->compare($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('240.00', $result->unitTotal->amount);
        self::assertSame('150.00', $result->packageTotal->amount);
        self::assertSame('90.00', $result->economy->amount);
        self::assertCount(2, $result->lines);
        self::assertSame('120.00', $result->lines[0]->unitTotalTtc->amount);
    }

    public function testEconomyIsZeroWhenPackageIsMoreExpensive(): void
    {
        [$comparator, $package] = $this->makeComparator(
            fixedPrice: '300.00',
            items: 2,
        );

        $result = $comparator->compare($package, new PricingContext(new \DateTimeImmutable('2026-02-01')));

        self::assertSame('240.00', $result->unitTotal->amount);
        self::assertSame('300.00', $result->packageTotal->amount);
        self::assertSame('0.00', $result->economy->amount);
    }

    /**
     * @return array{0: PackageComparator, 1: DiagnosticPackage}
     */
    private function makeComparator(string $fixedPrice, int $items): array
    {
        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: $fixedPrice,
            fixedPriceCurrency: 'EUR',
        );

        $diagnostics = [];
        $packageItems = [];
        for ($i = 0; $i < $items; $i++) {
            $diag = $this->makeDiagnostic();
            $diagnostics[] = $diag;
            $packageItems[] = new DiagnosticPackageItem($package, $diag->id());
        }

        $itemsRepo = $this->createStub(DiagnosticPackageItemRepository::class);
        $itemsRepo->method('findByPackage')->willReturn($packageItems);

        $diagRepo = $this->createStub(DiagnosticRepository::class);
        // find() is called once per line inside PackageComparator::compare (via PackagePriceCalculator::resolveLines).
        $diagRepo->method('find')->willReturnOnConsecutiveCalls(...$diagnostics);

        $prices = $this->makePriceCalculator('100.00');
        $packagePrices = new PackagePriceCalculator($itemsRepo, $diagRepo, $prices);

        return [new PackageComparator($packagePrices, $prices), $package];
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
