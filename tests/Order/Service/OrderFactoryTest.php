<?php

declare(strict_types=1);

namespace App\Tests\Order\Service;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Cart\Repository\CartRepository;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Order\Service\OrderFactory;
use App\Order\Service\OrderReferenceGenerator;
use App\Pricing\Enum\PriceStatus;
use App\Shared\Clock\FrozenClock;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

#[AllowMockObjectsWithoutExpectations]
final class OrderFactoryTest extends TestCase
{
    private FrozenClock $clock;

    protected function setUp(): void
    {
        $this->clock = new FrozenClock(new \DateTimeImmutable('2026-06-01 10:00'));
    }

    public function testCreatesOrderInConfirmedStateForOfflinePayment(): void
    {
        $session = $this->sessionAt(CheckoutState::CUSTOMER_INFORMATION_COMPLETED);
        $cart = $this->cartWithItem($session, '120.00');

        $factory = $this->buildFactory(session: $session, cart: $cart);

        $order = $factory->createFromCheckoutSession($session, paidOnline: false);

        self::assertSame(OrderStatus::CONFIRMED, $order->status());
        self::assertSame(OrderPaymentStatus::PENDING, $order->paymentStatus());
        self::assertNotNull($order->confirmedAt());
        self::assertCount(1, $order->items());
        self::assertSame('120.00', $order->total()->amount);

        $item = $order->items()->first();
        self::assertSame('20.00', $item->vatAmount()->amount);
        self::assertSame('120.00', $item->total()->amount);
    }

    public function testCreatesOrderInPendingPaymentStateForOnlinePayment(): void
    {
        $session = $this->sessionAt(CheckoutState::PENDING_PAYMENT);
        $cart = $this->cartWithItem($session, '240.00');

        $factory = $this->buildFactory(session: $session, cart: $cart);

        $order = $factory->createFromCheckoutSession($session, paidOnline: true);

        self::assertSame(OrderStatus::PENDING_PAYMENT, $order->status());
        self::assertSame(OrderPaymentStatus::PENDING, $order->paymentStatus());
        self::assertNull($order->confirmedAt());
        self::assertSame('240.00', $order->total()->amount);
    }

    public function testAttachesHeldAppointmentAndReleasesHoldWhenOffline(): void
    {
        $session = $this->sessionAt(CheckoutState::CUSTOMER_INFORMATION_COMPLETED);
        $appointment = new Appointment(
            startAt: $this->clock->now()->modify('+2 days'),
            endAt: $this->clock->now()->modify('+2 days +1 hour'),
        );
        $appointment->hold($this->clock->now()->modify('+15 minutes'));
        $session->setHeldAppointmentId($appointment->id(), $this->clock->now());

        $cart = $this->cartWithItem($session, '100.00');

        $factory = $this->buildFactory(session: $session, cart: $cart, appointment: $appointment);

        $order = $factory->createFromCheckoutSession($session, paidOnline: false);

        self::assertNotNull($order->appointmentId());
        self::assertTrue($order->appointmentId()->equals($appointment->id()));
        self::assertSame(AppointmentStatus::CONFIRMED, $appointment->status());
        self::assertTrue($appointment->orderId()?->equals($order->id()));
    }

    public function testKeepsAppointmentHeldWhenPaymentOnline(): void
    {
        $session = $this->sessionAt(CheckoutState::PENDING_PAYMENT);
        $appointment = new Appointment(
            startAt: $this->clock->now()->modify('+2 days'),
            endAt: $this->clock->now()->modify('+2 days +1 hour'),
        );
        $appointment->hold($this->clock->now()->modify('+15 minutes'));
        $session->setHeldAppointmentId($appointment->id(), $this->clock->now());

        $cart = $this->cartWithItem($session, '100.00');

        $factory = $this->buildFactory(session: $session, cart: $cart, appointment: $appointment);

        $factory->createFromCheckoutSession($session, paidOnline: true);

        self::assertSame(AppointmentStatus::HELD, $appointment->status());
    }

    public function testRejectsSessionInInvalidState(): void
    {
        $session = $this->sessionAt(CheckoutState::CART_CONFIGURED);
        $factory = $this->buildFactory(session: $session, cart: $this->cartWithItem($session, '50.00'));

        $this->expectException(\DomainException::class);
        $factory->createFromCheckoutSession($session, paidOnline: false);
    }

    public function testRejectsEmptyCart(): void
    {
        $session = $this->sessionAt(CheckoutState::CUSTOMER_INFORMATION_COMPLETED);
        $cart = new Cart($this->clock->now(), $session, Currency::eur());

        $factory = $this->buildFactory(session: $session, cart: $cart);

        $this->expectException(\DomainException::class);
        $factory->createFromCheckoutSession($session, paidOnline: false);
    }

    // ----- helpers -----

    private function sessionAt(CheckoutState $state): CheckoutSession
    {
        $session = new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: $this->clock->now(),
            expiresAt: $this->clock->now()->modify('+7 days'),
        );
        $session->setProjectId(new Ulid(), $this->clock->now());
        $session->setPropertyId(new Ulid(), $this->clock->now());
        $session->setMarking($state->value);

        return $session;
    }

    private function cartWithItem(CheckoutSession $session, string $totalTtc): Cart
    {
        $cart = new Cart($this->clock->now(), $session, Currency::eur());
        $eur = Currency::eur();

        $item = new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'Diagnostic DPE',
            quantity: 1,
            unitPrice: new Money($totalTtc, $eur),
            discount: new Money('0', $eur),
            total: new Money($totalTtc, $eur),
        );
        $cart->addItem($item);

        $cart->updateTotals(
            subtotal: new Money($totalTtc, $eur),
            discount: new Money('0', $eur),
            tax: new Money('0', $eur),
            total: new Money($totalTtc, $eur),
            status: PriceStatus::FINAL,
            at: $this->clock->now(),
        );

        return $cart;
    }

    private function buildFactory(
        CheckoutSession $session,
        Cart $cart,
        ?Appointment $appointment = null,
    ): OrderFactory {
        $carts = $this->createMock(CartRepository::class);
        $carts->method('findByCheckoutSession')->willReturn($cart);

        $diagnostic = new Diagnostic(
            reference: 'DPE',
            name: 'Diagnostic DPE',
            description: 'desc',
            category: DiagnosticCategory::DPE,
            durationMinutes: 60,
            eligibilityMetadata: [],
            createdAt: $this->clock->now(),
        );
        $diagnostics = $this->createMock(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturn($diagnostic);

        $appointments = $this->createMock(AppointmentRepository::class);
        $appointments->method('findById')->willReturn($appointment);

        $orders = $this->createMock(OrderRepository::class);
        $orders->method('findByReference')->willReturn(null);

        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('flush');

        return new OrderFactory(
            carts: $carts,
            diagnostics: $diagnostics,
            appointments: $appointments,
            references: new OrderReferenceGenerator($this->clock, $orders),
            orders: $orders,
            em: $em,
            clock: $this->clock,
        );
    }
}
