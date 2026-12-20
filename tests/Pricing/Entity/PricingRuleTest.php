<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Entity;

use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class PricingRuleTest extends TestCase
{
    public function testIsEffectiveWithinWindow(): void
    {
        $rule = new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => '99.00'],
            effectiveFrom: new \DateTimeImmutable('2026-01-01'),
            effectiveTo: new \DateTimeImmutable('2026-06-01'),
        );

        self::assertFalse($rule->isEffectiveAt(new \DateTimeImmutable('2025-12-31')));
        self::assertTrue($rule->isEffectiveAt(new \DateTimeImmutable('2026-01-01')));
        self::assertTrue($rule->isEffectiveAt(new \DateTimeImmutable('2026-05-31')));
        self::assertFalse($rule->isEffectiveAt(new \DateTimeImmutable('2026-06-01')));
    }

    public function testDeactivateMakesRuleInapplicable(): void
    {
        $rule = new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => '99.00'],
            effectiveFrom: new \DateTimeImmutable('2026-01-01'),
        );

        $rule->deactivate();

        self::assertFalse($rule->isEffectiveAt(new \DateTimeImmutable('2026-02-01')));
    }

    public function testInvalidWindowIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => '99.00'],
            effectiveFrom: new \DateTimeImmutable('2026-06-01'),
            effectiveTo: new \DateTimeImmutable('2026-01-01'),
        );
    }
}
