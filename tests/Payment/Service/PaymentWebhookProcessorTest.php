<?php

declare(strict_types=1);

namespace App\Tests\Payment\Service;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Order\Workflow\OrderWorkflow;
use App\Payment\Entity\Payment;
use App\Payment\Entity\PaymentWebhook;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Enum\PaymentWebhookStatus;
use App\Payment\Gateway\Fake\FakeGateway;
use App\Payment\Gateway\PaymentGatewayRegistry;
use App\Payment\Repository\PaymentRepository;
use App\Payment\Repository\PaymentWebhookRepository;
use App\Payment\Service\PaymentWebhookProcessor;
use App\Payment\Service\WebhookOutcome;
use App\Security\Webhook\WebhookSignatureVerifier;
use App\Shared\Clock\FrozenClock;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;
use Symfony\Component\Workflow\DefinitionBuilder;
use Symfony\Component\Workflow\MarkingStore\MethodMarkingStore;
use Symfony\Component\Workflow\StateMachine;
use Symfony\Component\Workflow\Transition;

#[AllowMockObjectsWithoutExpectations]
final class PaymentWebhookProcessorTest extends TestCase
{
    private const SECRET = 'test-secret';

    public function testProcessConfirmsOrderOnPaidEvent(): void
    {
        $order = $this->makeOrder(OrderStatus::PENDING_PAYMENT, OrderPaymentStatus::PENDING);
        $payment = new Payment(
            orderId: $order->id(),
            provider: FakeGateway::NAME,
            amount: $order->total(),
            idempotencyKey: 'k1',
            createdAt: new \DateTimeImmutable('2026-06-01'),
            providerReference: 'fake_ref_1',
        );

        $payments = $this->createMock(PaymentRepository::class);
        $payments->method('findByProviderReference')->with(FakeGateway::NAME, 'fake_ref_1')->willReturn($payment);

        $webhooks = $this->createMock(PaymentWebhookRepository::class);
        $webhooks->method('findByEvent')->willReturn(null);
        $webhooks->expects(self::once())->method('save');

        $orders = $this->createMock(OrderRepository::class);
        $orders->method('findById')->with($order->id())->willReturn($order);

        $processor = $this->makeProcessor($payments, $webhooks, $orders);

        $payload = $this->signedPayload('evt_paid_1', 'fake_ref_1', 'paid', $signature);
        $outcome = $processor->process(FakeGateway::NAME, $payload, $signature);

        self::assertSame(WebhookOutcome::PROCESSED, $outcome);
        self::assertSame(PaymentStatus::PAID, $payment->status());
        self::assertSame(OrderPaymentStatus::PAID, $order->paymentStatus());
        self::assertSame(OrderStatus::CONFIRMED, $order->status());
    }

    public function testProcessIsIdempotentOnDuplicateEvent(): void
    {
        $webhooks = $this->createMock(PaymentWebhookRepository::class);
        $webhooks->method('findByEvent')->willReturn(new PaymentWebhook(
            provider: FakeGateway::NAME,
            eventId: 'evt_dup',
            payloadReference: '',
            receivedAt: new \DateTimeImmutable('2026-06-01'),
            status: PaymentWebhookStatus::PROCESSED,
        ));
        $webhooks->expects(self::never())->method('save');

        $payments = $this->createMock(PaymentRepository::class);
        $payments->expects(self::never())->method('findByProviderReference');

        $processor = $this->makeProcessor(
            $payments,
            $webhooks,
            $this->createMock(OrderRepository::class),
        );

        $payload = $this->signedPayload('evt_dup', 'fake_ref_x', 'paid', $signature);
        $outcome = $processor->process(FakeGateway::NAME, $payload, $signature);

        self::assertSame(WebhookOutcome::DUPLICATE, $outcome);
    }

    public function testProcessIgnoresUnknownPayment(): void
    {
        $payments = $this->createMock(PaymentRepository::class);
        $payments->method('findByProviderReference')->willReturn(null);

        $webhooks = $this->createMock(PaymentWebhookRepository::class);
        $webhooks->method('findByEvent')->willReturn(null);

        $processor = $this->makeProcessor(
            $payments,
            $webhooks,
            $this->createMock(OrderRepository::class),
        );

        $payload = $this->signedPayload('evt_ghost', 'fake_unknown', 'paid', $signature);
        $outcome = $processor->process(FakeGateway::NAME, $payload, $signature);

        self::assertSame(WebhookOutcome::IGNORED, $outcome);
    }

    private function makeProcessor(
        PaymentRepository $payments,
        PaymentWebhookRepository $webhooks,
        OrderRepository $orders,
    ): PaymentWebhookProcessor {
        $gateway = new FakeGateway(new WebhookSignatureVerifier(), self::SECRET);
        $registry = new PaymentGatewayRegistry([$gateway]);
        $em = $this->createMock(EntityManagerInterface::class);
        $clock = new FrozenClock(new \DateTimeImmutable('2026-06-01 12:00'));

        return new PaymentWebhookProcessor(
            $registry,
            $payments,
            $webhooks,
            $orders,
            $this->buildOrderWorkflow($orders, $clock),
            $em,
            $clock,
        );
    }

    private function buildOrderWorkflow(OrderRepository $orders, FrozenClock $clock): OrderWorkflow
    {
        $builder = new DefinitionBuilder();
        $places = array_map(fn (OrderStatus $s) => $s->value, OrderStatus::cases());
        $builder->addPlaces($places);
        $builder->setInitialPlaces([OrderStatus::DRAFT->value]);
        $transitions = [
            ['confirm', [OrderStatus::DRAFT->value, OrderStatus::PENDING_CONFIRMATION->value, OrderStatus::PENDING_PAYMENT->value], OrderStatus::CONFIRMED->value],
            ['schedule', [OrderStatus::CONFIRMED->value], OrderStatus::SCHEDULED->value],
            ['start',    [OrderStatus::SCHEDULED->value], OrderStatus::IN_PROGRESS->value],
            ['complete', [OrderStatus::IN_PROGRESS->value], OrderStatus::COMPLETED->value],
            ['cancel',   [OrderStatus::DRAFT->value, OrderStatus::PENDING_CONFIRMATION->value, OrderStatus::PENDING_PAYMENT->value, OrderStatus::CONFIRMED->value, OrderStatus::SCHEDULED->value], OrderStatus::CANCELLED->value],
        ];
        foreach ($transitions as [$name, $froms, $to]) {
            foreach ($froms as $from) {
                $builder->addTransition(new Transition($name, $from, $to));
            }
        }

        $stateMachine = new StateMachine(
            $builder->build(),
            new MethodMarkingStore(true, 'marking'),
            null,
            'order',
        );

        return new OrderWorkflow($stateMachine, $orders, $clock);
    }

    private function signedPayload(string $eventId, string $providerReference, string $status, ?string &$signature): string
    {
        $payload = json_encode([
            'event_id' => $eventId,
            'provider_reference' => $providerReference,
            'status' => $status,
        ], JSON_THROW_ON_ERROR);
        $signature = (new WebhookSignatureVerifier())->sign($payload, self::SECRET);

        return $payload;
    }

    private function makeOrder(OrderStatus $status, OrderPaymentStatus $paymentStatus): Order
    {
        $eur = new Currency('EUR');
        return new Order(
            reference: 'QD-TEST-03',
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
