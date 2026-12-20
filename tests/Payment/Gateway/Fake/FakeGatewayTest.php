<?php

declare(strict_types=1);

namespace App\Tests\Payment\Gateway\Fake;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Payment\Entity\Payment;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Gateway\Fake\FakeGateway;
use App\Payment\Gateway\PaymentGatewayException;
use App\Security\Webhook\WebhookSignatureVerifier;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class FakeGatewayTest extends TestCase
{
    private const SECRET = 'test-secret';

    public function testCreateIntentReturnsDescriptorWithProviderReference(): void
    {
        $gateway = new FakeGateway(new WebhookSignatureVerifier(), self::SECRET);
        $order = $this->makeOrder();
        $payment = $this->makePayment($order);

        $descriptor = $gateway->createIntent($order, $payment, 'https://app/return', 'https://app/cancel');

        self::assertStringStartsWith('fake_', $descriptor->providerReference);
        self::assertStringContainsString($descriptor->providerReference, $descriptor->redirectUrl);
    }

    public function testParseWebhookReturnsEventWhenSignatureValid(): void
    {
        $verifier = new WebhookSignatureVerifier();
        $gateway = new FakeGateway($verifier, self::SECRET);
        $payload = json_encode([
            'event_id' => 'evt_1',
            'provider_reference' => 'fake_abc',
            'status' => 'paid',
        ], JSON_THROW_ON_ERROR);
        $signature = $verifier->sign($payload, self::SECRET);

        $event = $gateway->parseWebhook($payload, $signature);

        self::assertSame('evt_1', $event->eventId);
        self::assertSame('fake_abc', $event->providerReference);
        self::assertSame(PaymentStatus::PAID, $event->status);
    }

    public function testParseWebhookRejectsInvalidSignature(): void
    {
        $gateway = new FakeGateway(new WebhookSignatureVerifier(), self::SECRET);

        $this->expectException(PaymentGatewayException::class);
        $gateway->parseWebhook('{"event_id":"x","provider_reference":"y","status":"paid"}', 'wrong');
    }

    public function testParseWebhookRejectsMalformedPayload(): void
    {
        $verifier = new WebhookSignatureVerifier();
        $gateway = new FakeGateway($verifier, self::SECRET);
        $payload = '{"missing":"fields"}';
        $signature = $verifier->sign($payload, self::SECRET);

        $this->expectException(PaymentGatewayException::class);
        $gateway->parseWebhook($payload, $signature);
    }

    private function makeOrder(): Order
    {
        $eur = new Currency('EUR');
        return new Order(
            reference: 'QD-TEST-01',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: new Money('100.00', $eur),
            discount: new Money('0.00', $eur),
            tax: new Money('20.00', $eur),
            total: new Money('120.00', $eur),
            pricingSnapshot: [],
            status: OrderStatus::PENDING_PAYMENT,
            paymentStatus: OrderPaymentStatus::PENDING,
            createdAt: new \DateTimeImmutable('2026-06-01'),
        );
    }

    private function makePayment(Order $order): Payment
    {
        return new Payment(
            orderId: $order->id(),
            provider: FakeGateway::NAME,
            amount: $order->total(),
            idempotencyKey: 'k1',
            createdAt: new \DateTimeImmutable('2026-06-01'),
        );
    }
}
