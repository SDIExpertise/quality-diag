<?php

declare(strict_types=1);

namespace App\Tests\Package\Service;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Package\Service\PackageRecommender;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;

final class PackageRecommenderTest extends TestCase
{
    public function testEligibleForDelegatesToRepository(): void
    {
        $package = new DiagnosticPackage(
            name: 'Pack',
            description: '',
            projectType: ProjectType::SALE,
            pricingMode: PackagePricingMode::SUM_WITH_DISCOUNT,
            priority: 10,
            createdAt: new \DateTimeImmutable('2026-01-01'),
        );
        $repo = $this->createStub(DiagnosticPackageRepository::class);
        $repo->method('findEligible')->willReturn([$package]);

        $recommender = new PackageRecommender($repo);
        $result = $recommender->eligibleFor(ProjectType::SALE, new \DateTimeImmutable('2026-02-01'));

        self::assertCount(1, $result);
        self::assertSame($package, $result[0]);
    }

    public function testEligibleForReturnsEmptyListWhenNoMatch(): void
    {
        $repo = $this->createStub(DiagnosticPackageRepository::class);
        $repo->method('findEligible')->willReturn([]);

        $recommender = new PackageRecommender($repo);

        self::assertSame([], $recommender->eligibleFor(ProjectType::OTHER, new \DateTimeImmutable('2026-02-01')));
    }
}
