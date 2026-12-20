<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Entity;

use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Enum\CheckoutStep;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class CheckoutSessionTest extends TestCase
{
    public function testFreshSessionDefaults(): void
    {
        $session = new CheckoutSession(
            tokenHash: str_repeat('a', 64),
            createdAt: new \DateTimeImmutable('2026-01-01 10:00'),
            expiresAt: new \DateTimeImmutable('2026-01-08 10:00'),
        );

        self::assertSame(CheckoutState::STARTED, $session->state());
        self::assertSame('started', $session->getMarking());
        self::assertSame(CheckoutStep::PROJECT, $session->currentStep());
        self::assertFalse($session->pricingStale());
        self::assertNull($session->customer());
        self::assertNull($session->projectId());
        self::assertNull($session->propertyId());
        self::assertNull($session->pricingVersion());
    }

    public function testRejectsEmptyTokenHash(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new CheckoutSession(
            tokenHash: '   ',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
    }

    public function testRejectsNonFutureExpiry(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-08'),
            expiresAt: new \DateTimeImmutable('2026-01-01'),
        );
    }

    public function testMarkingRoundtripSetsState(): void
    {
        $session = new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $session->setMarking('project_completed');
        self::assertSame(CheckoutState::PROJECT_COMPLETED, $session->state());
    }

    public function testExpirationDetection(): void
    {
        $session = new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        self::assertFalse($session->isExpired(new \DateTimeImmutable('2026-01-07')));
        self::assertTrue($session->isExpired(new \DateTimeImmutable('2026-01-08')));
        self::assertTrue($session->isExpired(new \DateTimeImmutable('2026-01-09')));
    }

    public function testExtendExpirationRejectsPast(): void
    {
        $session = new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $this->expectException(\InvalidArgumentException::class);
        $session->extendExpiration(new \DateTimeImmutable('2026-01-02'), new \DateTimeImmutable('2026-01-03'));
    }

    public function testSettersUpdateTimestamp(): void
    {
        $session = new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $created = $session->updatedAt();

        $later = new \DateTimeImmutable('2026-01-02');
        $session->setProjectId(new Ulid(), $later);
        self::assertGreaterThan($created, $session->updatedAt());

        $session->markPricingStale($later);
        self::assertTrue($session->pricingStale());

        $session->updatePricingVersion('v2', $later);
        self::assertFalse($session->pricingStale());
        self::assertSame('v2', $session->pricingVersion());
    }

    public function testTerminalStates(): void
    {
        self::assertTrue(CheckoutState::COMPLETED->isTerminal());
        self::assertTrue(CheckoutState::ABANDONED->isTerminal());
        self::assertTrue(CheckoutState::EXPIRED->isTerminal());
        self::assertFalse(CheckoutState::STARTED->isTerminal());
        self::assertFalse(CheckoutState::PENDING_PAYMENT->isTerminal());
    }
}
