<?php

declare(strict_types=1);

namespace App\Tests\Diagnostic\Entity;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use PHPUnit\Framework\TestCase;

final class DiagnosticTest extends TestCase
{
    public function testReferenceIsUppercasedAndTrimmed(): void
    {
        $d = $this->make(['reference' => '  dpe-01 ']);

        self::assertSame('DPE-01', $d->reference());
    }

    public function testDefaultsAreApplied(): void
    {
        $at = new \DateTimeImmutable('2026-01-01');
        $d = $this->make(['createdAt' => $at]);

        self::assertTrue($d->isActive());
        self::assertSame(DiagnosticCategory::DPE, $d->category());
        self::assertSame(60, $d->durationMinutes());
        self::assertSame(['requires' => ['surface']], $d->eligibilityMetadata());
        self::assertSame($at, $d->createdAt());
        self::assertSame($at, $d->updatedAt());
    }

    public function testDeactivateTouchesUpdatedAt(): void
    {
        $d = $this->make(['createdAt' => new \DateTimeImmutable('2026-01-01')]);
        $later = new \DateTimeImmutable('2026-02-01');

        $d->deactivate($later);

        self::assertFalse($d->isActive());
        self::assertSame($later, $d->updatedAt());
    }

    public function testUpdateEligibilityReplacesMetadata(): void
    {
        $d = $this->make();
        $d->updateEligibility(['requires' => ['surface', 'year']], new \DateTimeImmutable('2026-02-01'));

        self::assertSame(['requires' => ['surface', 'year']], $d->eligibilityMetadata());
    }

    public function testEmptyReferenceIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->make(['reference' => '   ']);
    }

    public function testNonPositiveDurationIsRejected(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->make(['duration' => 0]);
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function make(array $overrides = []): Diagnostic
    {
        return new Diagnostic(
            $overrides['reference'] ?? 'DPE',
            $overrides['name'] ?? 'Diagnostic DPE',
            $overrides['description'] ?? 'Performance énergétique.',
            $overrides['category'] ?? DiagnosticCategory::DPE,
            $overrides['duration'] ?? 60,
            $overrides['metadata'] ?? ['requires' => ['surface']],
            $overrides['createdAt'] ?? new \DateTimeImmutable('2026-01-01'),
        );
    }
}
