<?php

declare(strict_types=1);

namespace App\Tests\Property\Enum;

use App\Property\Enum\ConstructionPeriod;
use PHPUnit\Framework\TestCase;

final class ConstructionPeriodTest extends TestCase
{
    public function testFromYearMapsRegulatoryThresholds(): void
    {
        self::assertSame(ConstructionPeriod::BEFORE_1948, ConstructionPeriod::fromYear(1920, 2026));
        self::assertSame(ConstructionPeriod::BEFORE_1948, ConstructionPeriod::fromYear(1948, 2026));
        self::assertSame(ConstructionPeriod::BETWEEN_1948_1997, ConstructionPeriod::fromYear(1949, 2026));
        self::assertSame(ConstructionPeriod::BETWEEN_1948_1997, ConstructionPeriod::fromYear(1997, 2026));
        self::assertSame(ConstructionPeriod::AFTER_1997, ConstructionPeriod::fromYear(1998, 2026));
        self::assertSame(ConstructionPeriod::AFTER_1997, ConstructionPeriod::fromYear(2011, 2026));
        self::assertSame(ConstructionPeriod::UNDER_15_YEARS, ConstructionPeriod::fromYear(2012, 2026));
        self::assertSame(ConstructionPeriod::UNDER_15_YEARS, ConstructionPeriod::fromYear(2024, 2026));
    }

    public function testRepresentativeYearRoundTripsToSamePeriod(): void
    {
        foreach (ConstructionPeriod::cases() as $period) {
            $year = $period->representativeYear(2026);
            self::assertSame($period, ConstructionPeriod::fromYear($year, 2026));
        }
    }

    public function testLabelsMatchUiButtons(): void
    {
        self::assertSame('< 1948', ConstructionPeriod::BEFORE_1948->label());
        self::assertSame('1948 - 1997', ConstructionPeriod::BETWEEN_1948_1997->label());
        self::assertSame('> 1997', ConstructionPeriod::AFTER_1997->label());
        self::assertSame('-15 ans', ConstructionPeriod::UNDER_15_YEARS->label());
    }
}
