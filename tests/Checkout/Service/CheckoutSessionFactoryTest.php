<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Service;

use App\Cart\Entity\Cart;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Service\CheckoutSessionFactory;
use App\Checkout\Service\CheckoutTokenGenerator;
use App\Shared\Clock\FrozenClock;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;

#[AllowMockObjectsWithoutExpectations]
final class CheckoutSessionFactoryTest extends TestCase
{
    public function testStartPersistsSessionAndCart(): void
    {
        $persisted = [];
        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('persist')->willReturnCallback(function (object $o) use (&$persisted): void {
            $persisted[] = $o;
        });
        $em->expects(self::once())->method('flush');

        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-01 10:00'));
        $factory = new CheckoutSessionFactory(
            new CheckoutTokenGenerator(),
            $em,
            $clock,
            ttlHours: 24,
        );

        $result = $factory->start(pricingVersion: 'v1');

        self::assertInstanceOf(CheckoutSession::class, $result['session']);
        self::assertInstanceOf(Cart::class, $result['cart']);
        self::assertSame(64, strlen($result['token']));
        self::assertNotSame($result['token'], $result['session']->tokenHash());
        self::assertSame('v1', $result['session']->pricingVersion());
        self::assertEquals(
            new \DateTimeImmutable('2026-01-02 10:00'),
            $result['session']->expiresAt(),
        );
        self::assertTrue($result['cart']->checkoutSessionId()->equals($result['session']->id()));
        self::assertCount(2, $persisted);
    }

    public function testTtlMustBePositive(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new CheckoutSessionFactory(
            new CheckoutTokenGenerator(),
            $this->createMock(EntityManagerInterface::class),
            new FrozenClock(new \DateTimeImmutable('2026-01-01')),
            ttlHours: 0,
        );
    }
}
