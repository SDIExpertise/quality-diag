<?php

declare(strict_types=1);

namespace App\Tests\Order\Entity;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class OrderBackofficeHelpersTest extends TestCase
{
    public function testPaymentModeLabelAndIsPaid(): void
    {
        $now = new \DateTimeImmutable('2026-12-20');

        $onSite = new Order(
            reference: 'QD-202612-AAA111',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: Money::of('270.00'),
            discount: Money::of('0.00'),
            tax: Money::of('0.00'),
            total: Money::of('270.00'),
            pricingSnapshot: ['paymentMode' => 'on_site'],
            status: OrderStatus::CONFIRMED,
            paymentStatus: OrderPaymentStatus::PENDING,
            createdAt: $now,
        );

        self::assertSame('Sur place', $onSite->paymentModeLabel());
        self::assertFalse($onSite->isPaid());

        $online = new Order(
            reference: 'QD-202612-BBB222',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: Money::of('270.00'),
            discount: Money::of('13.50'),
            tax: Money::of('0.00'),
            total: Money::of('256.50'),
            pricingSnapshot: ['paymentMode' => 'online'],
            status: OrderStatus::CONFIRMED,
            paymentStatus: OrderPaymentStatus::PAID,
            createdAt: $now,
        );

        self::assertSame('Carte bancaire', $online->paymentModeLabel());
        self::assertTrue($online->isPaid());
    }

    public function testOrderStatusLabelsAndBadgeVariants(): void
    {
        foreach (OrderStatus::cases() as $status) {
            self::assertNotSame('', $status->label());
            self::assertContains($status->badgeVariant(), ['secondary', 'warning', 'info', 'success', 'danger']);
        }

        self::assertSame('En cours de traitement', OrderStatus::CONFIRMED->label());
        self::assertSame('Annulée', OrderStatus::CANCELLED->label());
        self::assertSame('danger', OrderStatus::CANCELLED->badgeVariant());
    }
}
