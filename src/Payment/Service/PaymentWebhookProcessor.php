<?php

declare(strict_types=1);

namespace App\Payment\Service;

use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Notification\OrderNotifier;
use App\Order\Repository\OrderRepository;
use App\Order\Workflow\OrderWorkflow;
use App\Payment\Entity\PaymentWebhook;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Enum\PaymentWebhookStatus;
use App\Payment\Gateway\PaymentGatewayException;
use App\Payment\Gateway\PaymentGatewayRegistry;
use App\Payment\Repository\PaymentRepository;
use App\Payment\Repository\PaymentWebhookRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Verifies, deduplicates, and processes incoming payment webhook events (PRD §8.7).
 *
 * Processing is inline: signature check → persist audit row → update Payment →
 * transition Order (confirm) when applicable.
 */
final class PaymentWebhookProcessor
{
    public function __construct(
        private readonly PaymentGatewayRegistry $gateways,
        private readonly PaymentRepository $payments,
        private readonly PaymentWebhookRepository $webhooks,
        private readonly OrderRepository $orders,
        private readonly OrderWorkflow $orderWorkflow,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
        private readonly ?OrderNotifier $notifier = null,
    ) {
    }

    public function process(string $gatewayName, string $rawPayload, string $signature): WebhookOutcome
    {
        $gateway = $this->gateways->get($gatewayName);
        $event = $gateway->parseWebhook($rawPayload, $signature);

        if ($this->webhooks->findByEvent($event->provider, $event->eventId) instanceof PaymentWebhook) {
            return WebhookOutcome::DUPLICATE;
        }

        $webhook = new PaymentWebhook(
            provider: $event->provider,
            eventId: $event->eventId,
            payloadReference: substr($rawPayload, 0, 4000),
            receivedAt: $this->clock->now(),
        );
        $this->webhooks->save($webhook);

        $payment = $this->payments->findByProviderReference($event->provider, $event->providerReference);
        if (null === $payment) {
            $webhook->markProcessed($this->clock->now(), PaymentWebhookStatus::IGNORED);
            $this->em->flush();

            return WebhookOutcome::IGNORED;
        }

        $payment->markStatus($event->status, $this->clock->now());

        $paidOrder = null;
        if (PaymentStatus::PAID === $event->status) {
            $order = $this->orders->findById($payment->orderId());
            if (null !== $order) {
                // Un rejeu du statut PAID (autre eventId) ne doit pas renvoyer l'e-mail.
                if (OrderPaymentStatus::PAID !== $order->paymentStatus()) {
                    $paidOrder = $order;
                }
                $order->markPaymentStatus(OrderPaymentStatus::PAID);
                if (OrderStatus::CONFIRMED !== $order->status() && $this->orderWorkflow->can($order, 'confirm')) {
                    $this->orderWorkflow->confirm($order);
                }
            }
        } elseif (PaymentStatus::FAILED === $event->status) {
            $order = $this->orders->findById($payment->orderId());
            $order?->markPaymentStatus(OrderPaymentStatus::FAILED);
        }

        $webhook->markProcessed($this->clock->now(), PaymentWebhookStatus::PROCESSED);
        $this->em->flush();

        // Après flush : le worker async doit relire une commande déjà payée.
        if (null !== $paidOrder) {
            $this->notifier?->paymentReceived($paidOrder);
        }

        return WebhookOutcome::PROCESSED;
    }
}
