<?php

declare(strict_types=1);

namespace App\Tests\Cart\Service;

use App\Cart\Entity\Cart;
use App\Cart\Enum\CartItemSource;
use App\Cart\Service\AntiDuplicateResolver;
use App\Cart\Service\CartManager;
use App\Cart\Service\CartRecalculator;
use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Entity\DiagnosticPackageItem;
use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Package\Service\PackagePriceCalculator;
use App\Pricing\Calculator\DiscountCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Calculator\VatCalculator;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PricingRuleRepository;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class CartManagerTest extends TestCase
{
    public function testAddDiagnosticCreatesUnitLineAndTotals(): void
    {
        $diag = $this->makeDiagnostic();
        $manager = $this->makeManager(flatHt: '100.00', diagnostics: [$diag]);

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addDiagnostic($cart, $diag, $this->context());

        self::assertCount(1, $cart->items());
        $item = $cart->items()->first();
        self::assertSame(CartItemSource::UNIT, $item->sourceType());
        self::assertSame('120.00', $item->total()->amount);
        self::assertSame('120.00', $cart->total()->amount);
    }

    public function testAddingSameDiagnosticTwiceIncrementsQuantity(): void
    {
        $diag = $this->makeDiagnostic();
        $manager = $this->makeManager(flatHt: '100.00', diagnostics: [$diag]);

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addDiagnostic($cart, $diag, $this->context());
        $manager->addDiagnostic($cart, $diag, $this->context());

        self::assertCount(1, $cart->items());
        self::assertSame(2, $cart->items()->first()->quantity());
        self::assertSame('240.00', $cart->total()->amount);
    }

    public function testRemoveDiagnosticDropsUnitLine(): void
    {
        $diag = $this->makeDiagnostic();
        $manager = $this->makeManager(flatHt: '100.00', diagnostics: [$diag]);

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addDiagnostic($cart, $diag, $this->context());
        $manager->removeDiagnostic($cart, $diag->id());

        self::assertCount(0, $cart->items());
        self::assertSame('0.00', $cart->total()->amount);
    }

    public function testAddPackageFixedPriceDistributesAcrossLines(): void
    {
        $diag1 = $this->makeDiagnostic();
        $diag2 = $this->makeDiagnostic();
        $diag3 = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack vente',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: '299.00',
            fixedPriceCurrency: 'EUR',
        );

        $manager = $this->makeManager(
            flatHt: '100.00',
            diagnostics: [$diag1, $diag2, $diag3],
            packages: [$package],
            packageItems: [
                new DiagnosticPackageItem($package, $diag1->id()),
                new DiagnosticPackageItem($package, $diag2->id()),
                new DiagnosticPackageItem($package, $diag3->id()),
            ],
        );

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addPackage($cart, $package, $this->context());

        self::assertCount(3, $cart->items());
        self::assertSame('299.00', $cart->total()->amount);
        foreach ($cart->items() as $item) {
            self::assertSame(CartItemSource::PACKAGE, $item->sourceType());
            self::assertTrue($item->packageId()?->equals($package->id()));
        }
    }

    public function testAntiDuplicateFiresWhenPackageContainsExistingUnit(): void
    {
        // PRD §5.6 generalized: add diag unitaire, then add pack that contains it → unit removed.
        $diagShared = $this->makeDiagnostic();
        $diagExtra = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: '200.00',
            fixedPriceCurrency: 'EUR',
        );

        $manager = $this->makeManager(
            flatHt: '100.00',
            diagnostics: [$diagShared, $diagExtra],
            packages: [$package],
            packageItems: [
                new DiagnosticPackageItem($package, $diagShared->id()),
                new DiagnosticPackageItem($package, $diagExtra->id()),
            ],
        );

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addDiagnostic($cart, $diagShared, $this->context());
        self::assertSame('120.00', $cart->total()->amount);

        $manager->addPackage($cart, $package, $this->context());

        self::assertCount(2, $cart->items(), 'Only the 2 package lines remain; unit line is fused.');
        self::assertSame('200.00', $cart->total()->amount, 'Pack price wins; unit is not double-charged.');
        foreach ($cart->items() as $item) {
            self::assertSame(CartItemSource::PACKAGE, $item->sourceType());
        }
    }

    public function testRemovePackageClearsAllItsLines(): void
    {
        $diag1 = $this->makeDiagnostic();
        $diag2 = $this->makeDiagnostic();

        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::FIXED,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
            fixedPriceAmount: '150.00',
            fixedPriceCurrency: 'EUR',
        );

        $manager = $this->makeManager(
            flatHt: '100.00',
            diagnostics: [$diag1, $diag2],
            packages: [$package],
            packageItems: [
                new DiagnosticPackageItem($package, $diag1->id()),
                new DiagnosticPackageItem($package, $diag2->id()),
            ],
        );

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addPackage($cart, $package, $this->context());
        self::assertCount(2, $cart->items());

        $manager->removePackage($cart, $package->id());

        self::assertCount(0, $cart->items());
        self::assertSame('0.00', $cart->total()->amount);
    }

    public function testPendingReviewStatusBubblesUp(): void
    {
        $diag = $this->makeDiagnostic();
        // No applicable rule → PriceCalculator returns PENDING_REVIEW.
        $rules = $this->createStub(PricingRuleRepository::class);
        $rules->method('findApplicable')->willReturn(null);
        $prices = new PriceCalculator($rules, new VatCalculator(), new DiscountCalculator());

        $diagnosticRepo = $this->createStub(DiagnosticRepository::class);
        $diagnosticRepo->method('find')->willReturn($diag);

        $packageItems = $this->createStub(DiagnosticPackageItemRepository::class);
        $packageItems->method('findByPackage')->willReturn([]);

        $packagePrices = new PackagePriceCalculator($packageItems, $diagnosticRepo, $prices);

        $manager = new CartManager(
            $prices,
            $packagePrices,
            new AntiDuplicateResolver(),
            new CartRecalculator(
                $diagnosticRepo,
                $this->createStub(DiagnosticPackageRepository::class),
                $prices,
                $packagePrices,
            ),
        );

        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $manager->addDiagnostic($cart, $diag, $this->context());

        self::assertSame(PriceStatus::PENDING_REVIEW, $cart->pricingStatus());
    }

    private function context(): PricingContext
    {
        return new PricingContext(new \DateTimeImmutable('2026-02-01'));
    }

    private function makeDiagnostic(): Diagnostic
    {
        return new Diagnostic(
            reference: 'ref'.bin2hex(random_bytes(3)),
            name: 'Diag '.bin2hex(random_bytes(2)),
            description: '',
            category: DiagnosticCategory::DPE,
            durationMinutes: 60,
            eligibilityMetadata: [],
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    /**
     * @param list<Diagnostic> $diagnostics
     * @param list<DiagnosticPackage> $packages
     * @param list<DiagnosticPackageItem> $packageItems
     */
    private function makeManager(
        string $flatHt,
        array $diagnostics,
        array $packages = [],
        array $packageItems = [],
    ): CartManager {
        $rule = new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => $flatHt],
            effectiveFrom: new \DateTimeImmutable('2020-01-01'),
        );
        $rules = $this->createStub(PricingRuleRepository::class);
        $rules->method('findApplicable')->willReturn($rule);
        $prices = new PriceCalculator($rules, new VatCalculator(), new DiscountCalculator());

        $diagnosticRepo = $this->createStub(DiagnosticRepository::class);
        $diagnosticRepo->method('find')->willReturnCallback(
            function (Ulid $id) use ($diagnostics): ?Diagnostic {
                foreach ($diagnostics as $d) {
                    if ($d->id()->equals($id)) {
                        return $d;
                    }
                }
                return null;
            }
        );

        $packageItemsByPackage = [];
        foreach ($packageItems as $pi) {
            $packageItemsByPackage[(string) $pi->package()->id()][] = $pi;
        }
        $packageItemsRepo = $this->createStub(DiagnosticPackageItemRepository::class);
        $packageItemsRepo->method('findByPackage')->willReturnCallback(
            fn (DiagnosticPackage $p) => $packageItemsByPackage[(string) $p->id()] ?? []
        );

        $packageRepo = $this->createStub(DiagnosticPackageRepository::class);
        $packageRepo->method('find')->willReturnCallback(
            function (Ulid $id) use ($packages): ?DiagnosticPackage {
                foreach ($packages as $p) {
                    if ($p->id()->equals($id)) {
                        return $p;
                    }
                }
                return null;
            }
        );

        $packagePrices = new PackagePriceCalculator($packageItemsRepo, $diagnosticRepo, $prices);

        return new CartManager(
            $prices,
            $packagePrices,
            new AntiDuplicateResolver(),
            new CartRecalculator($diagnosticRepo, $packageRepo, $prices, $packagePrices),
        );
    }
}
