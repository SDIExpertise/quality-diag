<?php

declare(strict_types=1);

namespace App\Payment\Service;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Payment\Entity\Payment;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Gateway\PaymentGatewayRegistry;
use App\Payment\Gateway\PaymentIntentDescriptor;
use App\Payment\Repository\PaymentRepository;
use App\Shared\Clock\ClockInterface;

/**
 * Creates provider-side intents, persists the Payment aggregate, enforces idempotency.
 */
final class PaymentIntentService
{
    public function __construct(
        private readonly PaymentGatewayRegistry $gateways,
        private readonly PaymentRepository $payments,
        private readonly ClockInterface $clock,
    ) {
    }

    public function createIntent(Order $order, string $gatewayName, string $returnUrl, string $cancelUrl): PaymentIntentOutcome
    {
        if (OrderStatus::CONFIRMED === $order->status() && OrderPaymentStatus::PAID === $order->paymentStatus()) {
            throw new \DomainException(sprintf('Order %s is already paid.', $order->reference()));
        }

        $gateway = $this->gateways->get($gatewayName);
        $idempotencyKey = $this->buildIdempotencyKey($order, $gatewayName);

        $existing = $this->payments->findByIdempotencyKey($idempotencyKey);
        if ($existing instanceof Payment && PaymentStatus::PENDING !== $existing->status()) {
            throw new \DomainException(sprintf(
                'A payment for order %s already exists with status %s.',
                $order->reference(),
                $existing->status()->value,
            ));
        }

        $payment = $existing ?? new Payment(
            orderId: $order->id(),
            provider: $gatewayName,
            amount: $order->total(),
            idempotencyKey: $idempotencyKey,
            createdAt: $this->clock->now(),
        );

        $descriptor = $gateway->createIntent($order, $payment, $returnUrl, $cancelUrl);
        $payment->attachProviderReference($descriptor->providerReference);

        $this->payments->save($payment, true);

        return new PaymentIntentOutcome($payment, $descriptor);
    }

    private function buildIdempotencyKey(Order $order, string $gateway): string
    {
        return sprintf('order:%s:gateway:%s', $order->id(), $gateway);
    }
}
