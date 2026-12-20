<?php

declare(strict_types=1);

namespace App\Tests\Order\Notification;

use App\Appointment\Entity\Appointment;
use App\Customer\Entity\Customer;
use App\Order\Entity\Order;
use App\Order\Entity\OrderItem;
use App\Order\Enum\OrderItemSource;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Notification\OrderEmailFactory;
use App\Shared\Money\Money;
use Symfony\Bridge\Twig\Mime\BodyRenderer;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Uid\Ulid;

final class OrderEmailFactoryTest extends KernelTestCase
{
    private function order(?Customer $customer): Order
    {
        $order = new Order(
            'QD-2026-0001', new Ulid(), new Ulid(),
            Money::of('100'), Money::of('5'), Money::of('19'), Money::of('114'),
            [], OrderStatus::CONFIRMED, OrderPaymentStatus::PAID, new \DateTimeImmutable(), $customer,
        );
        $order->addItem(new OrderItem(
            $order, new Ulid(), OrderItemSource::UNIT, 'QD-2026-0001-1', 'DPE', 1,
            Money::of('100'), Money::of('5'), Money::of('19'), Money::of('114'),
        ));

        return $order;
    }

    private function render(\Symfony\Bridge\Twig\Mime\TemplatedEmail $email): \Symfony\Bridge\Twig\Mime\TemplatedEmail
    {
        (new BodyRenderer(self::getContainer()->get('twig')))->render($email);

        return $email;
    }

    public function testBuildsThreeEmailsAndRendersBodies(): void
    {
        self::bootKernel();
        $factory = new OrderEmailFactory('Quality\'Diag <no-reply@example.test>');
        $customer = new Customer('Jean@Example.com', 'hash', new \DateTimeImmutable());
        $order = $this->order($customer);
        $appt = new Appointment(new \DateTimeImmutable('2027-01-10 09:00'), new \DateTimeImmutable('2027-01-10 11:00'), null, '12 rue X, Paris');

        $confirmation = $this->render($factory->orderConfirmation($order));
        self::assertSame('jean@example.com', $confirmation->getTo()[0]->getAddress());
        self::assertStringContainsString('QD-2026-0001', (string) $confirmation->getSubject());
        self::assertStringContainsString('114,00', (string) $confirmation->getHtmlBody());
        self::assertStringContainsString('114,00', (string) $confirmation->getTextBody());

        $paid = $this->render($factory->paymentReceived($order));
        self::assertStringContainsString('paiement', mb_strtolower((string) $paid->getHtmlBody()));

        $rdv = $this->render($factory->appointmentConfirmed($order, $appt));
        self::assertStringContainsString('10/01/2027', (string) $rdv->getHtmlBody());
        self::assertStringContainsString('12 rue X', (string) $rdv->getTextBody());
    }

    public function testRequiresACustomer(): void
    {
        $this->expectException(\DomainException::class);
        (new OrderEmailFactory('a@b.test'))->orderConfirmation($this->order(null));
    }
}
