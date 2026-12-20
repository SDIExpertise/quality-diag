<?php

declare(strict_types=1);

namespace App\Tests\Order\Workflow;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Order\Workflow\OrderWorkflow;
use App\Shared\Clock\FrozenClock;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;
use Symfony\Component\Workflow\DefinitionBuilder;
use Symfony\Component\Workflow\MarkingStore\MethodMarkingStore;
use Symfony\Component\Workflow\StateMachine;
use Symfony\Component\Workflow\Transition;

#[AllowMockObjectsWithoutExpectations]
final class OrderWorkflowTest extends TestCase
{
    private FrozenClock $clock;

    protected function setUp(): void
    {
        $this->clock = new FrozenClock(new \DateTimeImmutable('2026-06-01 10:00'));
    }

    public function testConfirmTransitionsPendingPaymentToConfirmed(): void
    {
        $order = $this->makeOrder(OrderStatus::PENDING_PAYMENT);
        $workflow = $this->buildWorkflow();

        $workflow->confirm($order);

        self::assertSame(OrderStatus::CONFIRMED, $order->status());
        self::assertSame('2026-06-01 10:00', $order->confirmedAt()?->format('Y-m-d H:i'));
    }

    public function testConfirmTransitionsDraftToConfirmed(): void
    {
        $order = $this->makeOrder(OrderStatus::DRAFT);
        $workflow = $this->buildWorkflow();

        $workflow->confirm($order);

        self::assertSame(OrderStatus::CONFIRMED, $order->status());
    }

    public function testScheduleTransitionsConfirmedToScheduled(): void
    {
        $order = $this->makeOrder(OrderStatus::CONFIRMED);
        $workflow = $this->buildWorkflow();

        $workflow->schedule($order);

        self::assertSame(OrderStatus::SCHEDULED, $order->status());
    }

    public function testStartTransitionsScheduledToInProgress(): void
    {
        $order = $this->makeOrder(OrderStatus::SCHEDULED);
        $workflow = $this->buildWorkflow();

        $workflow->start($order);

        self::assertSame(OrderStatus::IN_PROGRESS, $order->status());
    }

    public function testCompleteTransitionsInProgressToCompleted(): void
    {
        $order = $this->makeOrder(OrderStatus::IN_PROGRESS);
        $workflow = $this->buildWorkflow();

        $workflow->complete($order);

        self::assertSame(OrderStatus::COMPLETED, $order->status());
    }

    public function testCancelTransitionsConfirmedToCancelled(): void
    {
        $order = $this->makeOrder(OrderStatus::CONFIRMED);
        $workflow = $this->buildWorkflow();

        $workflow->cancel($order);

        self::assertSame(OrderStatus::CANCELLED, $order->status());
    }

    public function testCancelTransitionsPendingPaymentToCancelled(): void
    {
        $order = $this->makeOrder(OrderStatus::PENDING_PAYMENT);
        $workflow = $this->buildWorkflow();

        $workflow->cancel($order);

        self::assertSame(OrderStatus::CANCELLED, $order->status());
    }

    public function testConfirmThrowsWhenAlreadyCompleted(): void
    {
        $order = $this->makeOrder(OrderStatus::COMPLETED);
        $workflow = $this->buildWorkflow();

        $this->expectException(\DomainException::class);
        $this->expectExceptionMessageMatches('/confirm/');

        $workflow->confirm($order);
    }

    public function testCancelThrowsWhenAlreadyCompleted(): void
    {
        $order = $this->makeOrder(OrderStatus::COMPLETED);
        $workflow = $this->buildWorkflow();

        $this->expectException(\DomainException::class);
        $this->expectExceptionMessageMatches('/cancel/');

        $workflow->cancel($order);
    }

    public function testScheduleThrowsWhenNotConfirmed(): void
    {
        $order = $this->makeOrder(OrderStatus::DRAFT);
        $workflow = $this->buildWorkflow();

        $this->expectException(\DomainException::class);
        $this->expectExceptionMessageMatches('/schedule/');

        $workflow->schedule($order);
    }

    public function testCanReturnsCorrectly(): void
    {
        $workflow = $this->buildWorkflow();

        self::assertTrue($workflow->can($this->makeOrder(OrderStatus::CONFIRMED), 'schedule'));
        self::assertFalse($workflow->can($this->makeOrder(OrderStatus::DRAFT), 'schedule'));
        self::assertFalse($workflow->can($this->makeOrder(OrderStatus::CANCELLED), 'cancel'));
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private function makeOrder(OrderStatus $status): Order
    {
        $eur = new Currency('EUR');
        $zero = new Money('0.00', $eur);
        $total = new Money('120.00', $eur);

        $order = new Order(
            reference: 'QD-202606-TEST01',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: $total,
            discount: $zero,
            tax: new Money('20.00', $eur),
            total: $total,
            pricingSnapshot: [],
            status: $status,
            paymentStatus: OrderPaymentStatus::PENDING,
            createdAt: $this->clock->now(),
        );

        return $order;
    }

    private function buildWorkflow(): OrderWorkflow
    {
        $builder = new DefinitionBuilder();
        $places = array_map(fn (OrderStatus $s) => $s->value, OrderStatus::cases());
        $builder->addPlaces($places);
        $builder->setInitialPlaces([OrderStatus::DRAFT->value]);

        // StateMachine requires exactly one from per Transition; replicate what the YAML loader does.
        $rawTransitions = [
            ['confirm', [OrderStatus::DRAFT->value, OrderStatus::PENDING_CONFIRMATION->value, OrderStatus::PENDING_PAYMENT->value], OrderStatus::CONFIRMED->value],
            ['schedule', [OrderStatus::CONFIRMED->value], OrderStatus::SCHEDULED->value],
            ['start',    [OrderStatus::SCHEDULED->value], OrderStatus::IN_PROGRESS->value],
            ['complete', [OrderStatus::IN_PROGRESS->value], OrderStatus::COMPLETED->value],
            ['cancel',   [OrderStatus::DRAFT->value, OrderStatus::PENDING_CONFIRMATION->value, OrderStatus::PENDING_PAYMENT->value, OrderStatus::CONFIRMED->value, OrderStatus::SCHEDULED->value], OrderStatus::CANCELLED->value],
        ];
        foreach ($rawTransitions as [$name, $froms, $to]) {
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

        $repository = $this->createMock(OrderRepository::class);
        $repository->method('save');

        return new OrderWorkflow($stateMachine, $repository, $this->clock);
    }
}
