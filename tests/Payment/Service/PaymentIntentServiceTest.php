<?php

declare(strict_types=1);

namespace App\Tests\Payment\Service;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Payment\Entity\Payment;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Gateway\Fake\FakeGateway;
use App\Payment\Gateway\PaymentGatewayRegistry;
use App\Payment\Repository\PaymentRepository;
use App\Payment\Service\PaymentIntentService;
use App\Security\Webhook\WebhookSignatureVerifier;
use App\Shared\Clock\FrozenClock;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

#[AllowMockObjectsWithoutExpectations]
final class PaymentIntentServiceTest extends TestCase
{
    public function testCreateIntentPersistsPaymentAndReturnsDescriptor(): void
    {
        $order = $this->makeOrder(OrderStatus::PENDING_PAYMENT, OrderPaymentStatus::PENDING);
        $repo = $this->createMock(PaymentRepository::class);
        $repo->method('findByIdempotencyKey')->willReturn(null);
        $repo->expects(self::once())->method('save');

        $service = $this->makeService($repo);
        $outcome = $service->createIntent($order, FakeGateway::NAME, 'https://app/ret', 'https://app/cancel');

        self::assertSame($order->id(), $outcome->payment->orderId());
        self::assertSame(FakeGateway::NAME, $outcome->payment->provider());
        self::assertSame(PaymentStatus::PENDING, $outcome->payment->status());
        self::assertSame($outcome->descriptor->providerReference, $outcome->payment->providerReference());
    }

    public function testCreateIntentRejectsAlreadyPaidOrder(): void
    {
        $order = $this->makeOrder(OrderStatus::CONFIRMED, OrderPaymentStatus::PAID);
        $service = $this->makeService($this->createMock(PaymentRepository::class));

        $this->expectException(\DomainException::class);
        $service->createIntent($order, FakeGateway::NAME, 'https://app/ret', 'https://app/cancel');
    }

    public function testCreateIntentRejectsExistingTerminalPayment(): void
    {
        $order = $this->makeOrder(OrderStatus::PENDING_PAYMENT, OrderPaymentStatus::PENDING);
        $existing = new Payment(
            orderId: $order->id(),
            provider: FakeGateway::NAME,
            amount: $order->total(),
            idempotencyKey: 'order:'.$order->id().':gateway:fake',
            createdAt: new \DateTimeImmutable('2026-06-01'),
            status: PaymentStatus::PAID,
        );
        $repo = $this->createMock(PaymentRepository::class);
        $repo->method('findByIdempotencyKey')->willReturn($existing);

        $service = $this->makeService($repo);

        $this->expectException(\DomainException::class);
        $service->createIntent($order, FakeGateway::NAME, 'https://app/ret', 'https://app/cancel');
    }

    private function makeService(PaymentRepository $repo): PaymentIntentService
    {
        $gateway = new FakeGateway(new WebhookSignatureVerifier(), 'test-secret');
        $registry = new PaymentGatewayRegistry([$gateway]);
        $clock = new FrozenClock(new \DateTimeImmutable('2026-06-01 12:00'));

        return new PaymentIntentService($registry, $repo, $clock);
    }

    private function makeOrder(OrderStatus $status, OrderPaymentStatus $paymentStatus): Order
    {
        $eur = new Currency('EUR');
        return new Order(
            reference: 'QD-TEST-02',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: new Money('100.00', $eur),
            discount: new Money('0.00', $eur),
            tax: new Money('20.00', $eur),
            total: new Money('120.00', $eur),
            pricingSnapshot: [],
            status: $status,
            paymentStatus: $paymentStatus,
            createdAt: new \DateTimeImmutable('2026-06-01'),
        );
    }
}
