<?php

declare(strict_types=1);

namespace App\Tests\Package\Entity;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Entity\DiagnosticPackageItem;
use App\Package\Enum\PackagePricingMode;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class DiagnosticPackageItemTest extends TestCase
{
    private function makePackage(): DiagnosticPackage
    {
        return new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 0,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    public function testDefaultQuantityIsOneAndNotOptional(): void
    {
        $item = new DiagnosticPackageItem($this->makePackage(), new Ulid());

        self::assertSame(1, $item->quantity());
        self::assertFalse($item->isOptional());
        self::assertSame([], $item->conditions());
    }

    public function testQuantityZeroIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        new DiagnosticPackageItem($this->makePackage(), new Ulid(), 0);
    }

    public function testOptionalItemCarriesConditions(): void
    {
        $item = new DiagnosticPackageItem(
            $this->makePackage(),
            new Ulid(),
            quantity: 2,
            optional: true,
            conditions: ['when' => 'built_before:1949'],
        );

        self::assertSame(2, $item->quantity());
        self::assertTrue($item->isOptional());
        self::assertSame(['when' => 'built_before:1949'], $item->conditions());
    }
}
