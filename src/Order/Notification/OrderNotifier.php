<?php

declare(strict_types=1);

namespace App\Order\Notification;

use App\Order\Entity\Order;
use Symfony\Component\Messenger\MessageBusInterface;

/**
 * Point d'entrée unique pour demander l'envoi des e-mails d'une commande.
 * L'envoi est asynchrone (Messenger) : l'appelant doit avoir flushé la commande avant.
 */
final class OrderNotifier
{
    public function __construct(private readonly MessageBusInterface $bus)
    {
    }

    /** Commande validée sans paiement immédiat (Mode B). */
    public function orderConfirmed(Order $order): void
    {
        $this->dispatch($order, OrderEmailKind::ORDER_CONFIRMATION);
        $this->dispatchAppointment($order);
    }

    /** Paiement confirmé par le webhook. */
    public function paymentReceived(Order $order): void
    {
        $this->dispatch($order, OrderEmailKind::PAYMENT_RECEIVED);
        $this->dispatchAppointment($order);
    }

    private function dispatchAppointment(Order $order): void
    {
        if (null !== $order->appointmentId()) {
            $this->dispatch($order, OrderEmailKind::APPOINTMENT_CONFIRMED);
        }
    }

    private function dispatch(Order $order, OrderEmailKind $kind): void
    {
        $this->bus->dispatch(new SendOrderEmail((string) $order->id(), $kind));
    }
}
