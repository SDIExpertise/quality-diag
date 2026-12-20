<?php

declare(strict_types=1);

namespace App\Tests\Order\Notification;

use App\Appointment\Repository\AppointmentRepository;
use App\Order\Notification\OrderEmailFactory;
use App\Order\Notification\OrderEmailKind;
use App\Order\Notification\SendOrderEmail;
use App\Order\Notification\SendOrderEmailHandler;
use App\Order\Repository\OrderRepository;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Uid\Ulid;

final class SendOrderEmailHandlerTest extends TestCase
{
    public function testUnknownOrderSendsNothing(): void
    {
        $orders = $this->createMock(OrderRepository::class);
        $orders->method('findById')->willReturn(null);
        $mailer = $this->createMock(MailerInterface::class);
        $mailer->expects(self::never())->method('send');

        $handler = new SendOrderEmailHandler(
            $orders,
            $this->createMock(AppointmentRepository::class),
            new OrderEmailFactory('a@b.test'),
            $mailer,
        );
        $handler(new SendOrderEmail((string) new Ulid(), OrderEmailKind::PAYMENT_RECEIVED));
    }
}
