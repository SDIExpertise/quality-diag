<?php

declare(strict_types=1);

namespace App\Tests\Checkout\MessageHandler;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Appointment\Service\TemporaryLockService;
use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Cart\Repository\CartRepository;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Enum\CheckoutTransition;
use App\Checkout\Message\ExpireCheckoutSessions;
use App\Checkout\MessageHandler\ExpireCheckoutSessionsHandler;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Checkout\Service\CheckoutStateMachine;
use App\Shared\Clock\FrozenClock;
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
final class ExpireCheckoutSessionsHandlerTest extends TestCase
{
    private function buildStateMachine(FrozenClock $clock): CheckoutStateMachine
    {
        $builder = new DefinitionBuilder();
        $places = array_map(fn (CheckoutState $s) => $s->value, CheckoutState::cases());
        $builder->addPlaces($places);
        $builder->setInitialPlaces([CheckoutState::STARTED->value]);
        $nonTerminal = array_filter(
            CheckoutState::cases(),
            fn (CheckoutState $s) => !$s->isTerminal(),
        );
        foreach ($nonTerminal as $from) {
            $builder->addTransition(new Transition(CheckoutTransition::EXPIRE->value, $from->value, CheckoutState::EXPIRED->value));
        }
        $workflow = new StateMachine($builder->build(), new MethodMarkingStore(true, 'marking'), null, 'checkout');

        return new CheckoutStateMachine($workflow, $clock);
    }

    private function buildHandler(
        FrozenClock $clock,
        CheckoutSessionRepository $sessions,
        CartRepository $carts,
        AppointmentRepository $appointmentRepo,
        EntityManagerInterface $em,
    ): ExpireCheckoutSessionsHandler {
        return new ExpireCheckoutSessionsHandler(
            $sessions,
            $this->buildStateMachine($clock),
            $carts,
            $appointmentRepo,
            new TemporaryLockService($appointmentRepo),
            $em,
            $clock,
        );
    }

    public function testExpiresFoundSessionsAndClearsCarts(): void
    {
        $now = new \DateTimeImmutable('2026-02-01');
        $clock = new FrozenClock($now);

        $s1 = new CheckoutSession(
            tokenHash: 'h1',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $s2 = new CheckoutSession(
            tokenHash: 'h2',
            createdAt: new \DateTimeImmutable('2026-01-02'),
            expiresAt: new \DateTimeImmutable('2026-01-09'),
        );

        $sessions = $this->createMock(CheckoutSessionRepository::class);
        $sessions->expects(self::once())
            ->method('findExpired')
            ->with($now, 50)
            ->willReturn([$s1, $s2]);

        $cart1 = new Cart(new \DateTimeImmutable('2026-01-01'), $s1);
        $cart1->addItem(new CartItem(
            cart: $cart1,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'DPE',
            quantity: 1,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('120.00'),
        ));

        $carts = $this->createMock(CartRepository::class);
        $carts->method('findByCheckoutSession')->willReturnMap([
            [$s1->id(), $cart1],
            [$s2->id(), null],
        ]);

        $appointmentRepo = $this->createMock(AppointmentRepository::class);
        $appointmentRepo->expects(self::never())->method('findById');

        $em = $this->createMock(EntityManagerInterface::class);
        $em->expects(self::once())->method('flush');

        $handler = $this->buildHandler($clock, $sessions, $carts, $appointmentRepo, $em);

        $count = $handler(new ExpireCheckoutSessions(50));

        self::assertSame(2, $count);
        self::assertSame(CheckoutState::EXPIRED, $s1->state());
        self::assertSame(CheckoutState::EXPIRED, $s2->state());
        self::assertCount(0, $cart1->items());
    }

    public function testCancelsHeldAppointmentOnExpiry(): void
    {
        $now = new \DateTimeImmutable('2026-02-01');
        $clock = new FrozenClock($now);

        $appointment = new Appointment(
            startAt: new \DateTimeImmutable('2026-02-10 09:00'),
            endAt: new \DateTimeImmutable('2026-02-10 10:00'),
        );
        $appointment->hold(new \DateTimeImmutable('2026-02-01 00:30'));

        $session = new CheckoutSession(
            tokenHash: 'h1',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $session->setHeldAppointmentId($appointment->id(), new \DateTimeImmutable('2026-01-05'));

        $sessions = $this->createMock(CheckoutSessionRepository::class);
        $sessions->method('findExpired')->willReturn([$session]);

        $appointmentRepo = $this->createMock(AppointmentRepository::class);
        $appointmentRepo->method('findById')->with($appointment->id())->willReturn($appointment);
        $appointmentRepo->expects(self::once())->method('save')->with($appointment, false);

        $em = $this->createMock(EntityManagerInterface::class);

        $handler = $this->buildHandler(
            $clock,
            $sessions,
            $this->createMock(CartRepository::class),
            $appointmentRepo,
            $em,
        );

        self::assertSame(1, $handler(new ExpireCheckoutSessions()));
        self::assertSame(AppointmentStatus::AVAILABLE, $appointment->status());
        self::assertNull($appointment->holdExpiresAt());
    }

    public function testNoFlushWhenNothingToExpire(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-02-01'));

        $sessions = $this->createMock(CheckoutSessionRepository::class);
        $sessions->method('findExpired')->willReturn([]);

        $em = $this->createMock(EntityManagerInterface::class);
        $em->expects(self::never())->method('flush');

        $handler = $this->buildHandler(
            $clock,
            $sessions,
            $this->createMock(CartRepository::class),
            $this->createMock(AppointmentRepository::class),
            $em,
        );

        self::assertSame(0, $handler(new ExpireCheckoutSessions()));
    }
}
