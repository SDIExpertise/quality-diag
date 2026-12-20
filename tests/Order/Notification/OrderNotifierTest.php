<?php

declare(strict_types=1);

namespace App\Tests\Order\Notification;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Notification\OrderEmailKind;
use App\Order\Notification\OrderNotifier;
use App\Order\Notification\SendOrderEmail;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Messenger\Envelope;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Component\Uid\Ulid;

final class OrderNotifierTest extends TestCase
{
    /** @return array{0: OrderNotifier, 1: \ArrayObject<int, SendOrderEmail>} */
    private function notifier(): array
    {
        $sent = new \ArrayObject();
        $bus = new class($sent) implements MessageBusInterface {
            public function __construct(private readonly \ArrayObject $sent)
            {
            }

            public function dispatch(object $message, array $stamps = []): Envelope
            {
                $this->sent[] = $message;

                return new Envelope($message);
            }
        };

        return [new OrderNotifier($bus), $sent];
    }

    private function order(?Ulid $appointmentId): Order
    {
        return new Order(
            'QD-1', new Ulid(), new Ulid(), Money::of('1'), Money::of('0'), Money::of('0'), Money::of('1'),
            [], OrderStatus::CONFIRMED, OrderPaymentStatus::PAID, new \DateTimeImmutable(), null, $appointmentId,
        );
    }

    public function testPaymentReceivedWithAppointmentSendsTwoEmails(): void
    {
        [$notifier, $sent] = $this->notifier();
        $order = $this->order(new Ulid());
        $notifier->paymentReceived($order);

        self::assertSame(
            [OrderEmailKind::PAYMENT_RECEIVED, OrderEmailKind::APPOINTMENT_CONFIRMED],
            array_map(static fn (SendOrderEmail $m) => $m->kind, $sent->getArrayCopy()),
        );
        self::assertSame((string) $order->id(), $sent[0]->orderId);
    }

    public function testOrderConfirmedWithoutAppointmentSendsOnlyConfirmation(): void
    {
        [$notifier, $sent] = $this->notifier();
        $notifier->orderConfirmed($this->order(null));

        self::assertCount(1, $sent);
        self::assertSame(OrderEmailKind::ORDER_CONFIRMATION, $sent[0]->kind);
    }
}
