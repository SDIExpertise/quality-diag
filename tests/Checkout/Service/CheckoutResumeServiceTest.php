<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Service;

use App\Cart\Repository\CartRepository;
use App\Cart\Service\CartRecalculator;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Checkout\Service\CheckoutResumeService;
use App\Checkout\Service\CheckoutTokenGenerator;
use App\Shared\Clock\FrozenClock;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;

#[AllowMockObjectsWithoutExpectations]
final class CheckoutResumeServiceTest extends TestCase
{
    private function make(
        FrozenClock $clock,
        ?CheckoutSession $returnedSession,
    ): array {
        $sessions = $this->createMock(CheckoutSessionRepository::class);
        $sessions->method('findByTokenHash')->willReturn($returnedSession);

        $carts = $this->createMock(CartRepository::class);
        $recalc = $this->createMock(CartRecalculator::class);
        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('flush');

        $svc = new CheckoutResumeService(
            $sessions,
            new CheckoutTokenGenerator(),
            $carts,
            $recalc,
            $em,
            $clock,
        );

        return [$svc, $carts, $recalc];
    }

    public function testReturnsNullForUnknownToken(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        [$svc] = $this->make($clock, null);
        self::assertNull($svc->resume('whatever'));
    }

    public function testReturnsNullForExpiredSession(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-02-01'));
        $session = new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        [$svc] = $this->make($clock, $session);
        self::assertNull($svc->resume('tok'));
    }

    public function testReturnsNullForTerminalSession(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        $session = new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $session->setMarking(CheckoutState::COMPLETED->value);
        [$svc] = $this->make($clock, $session);
        self::assertNull($svc->resume('tok'));
    }

    public function testResumeReturnsSessionWhenPricingVersionUnchanged(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        $session = new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
            pricingVersion: 'v1',
        );
        [$svc] = $this->make($clock, $session);
        $returned = $svc->resume('tok', 'v1');
        self::assertSame($session, $returned);
        self::assertFalse($session->pricingStale());
    }

    public function testMarksStaleWhenPricingVersionChanged(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        $session = new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
            pricingVersion: 'v1',
        );
        [$svc] = $this->make($clock, $session);
        $returned = $svc->resume('tok', 'v2');
        self::assertSame($session, $returned);
        self::assertTrue($session->pricingStale());
    }
}
