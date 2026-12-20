<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Service;

use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Enum\CheckoutTransition;
use App\Checkout\Service\CheckoutStateMachine;
use App\Shared\Clock\FrozenClock;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Workflow\DefinitionBuilder;
use Symfony\Component\Workflow\MarkingStore\MethodMarkingStore;
use Symfony\Component\Workflow\StateMachine;
use Symfony\Component\Workflow\Transition;

final class CheckoutStateMachineTest extends TestCase
{
    private function build(FrozenClock $clock): CheckoutStateMachine
    {
        $builder = new DefinitionBuilder();
        $places = array_map(fn (CheckoutState $s) => $s->value, CheckoutState::cases());
        $builder->addPlaces($places);
        $builder->setInitialPlaces([CheckoutState::STARTED->value]);

        $happyPath = [
            [CheckoutTransition::COMPLETE_PROJECT, CheckoutState::STARTED, CheckoutState::PROJECT_COMPLETED],
            [CheckoutTransition::COMPLETE_PROPERTY, CheckoutState::PROJECT_COMPLETED, CheckoutState::PROPERTY_COMPLETED],
            [CheckoutTransition::COMPLETE_QUALIFICATION, CheckoutState::PROPERTY_COMPLETED, CheckoutState::QUALIFICATION_COMPLETED],
            [CheckoutTransition::CONFIGURE_CART, CheckoutState::QUALIFICATION_COMPLETED, CheckoutState::CART_CONFIGURED],
            [CheckoutTransition::SELECT_APPOINTMENT, CheckoutState::CART_CONFIGURED, CheckoutState::APPOINTMENT_SELECTED],
            [CheckoutTransition::COMPLETE_CUSTOMER_INFORMATION, CheckoutState::APPOINTMENT_SELECTED, CheckoutState::CUSTOMER_INFORMATION_COMPLETED],
            [CheckoutTransition::REQUEST_PAYMENT, CheckoutState::CUSTOMER_INFORMATION_COMPLETED, CheckoutState::PENDING_PAYMENT],
            [CheckoutTransition::COMPLETE, CheckoutState::PENDING_PAYMENT, CheckoutState::COMPLETED],
        ];
        foreach ($happyPath as [$t, $from, $to]) {
            $builder->addTransition(new Transition($t->value, $from->value, $to->value));
        }

        $nonTerminal = array_filter(
            CheckoutState::cases(),
            fn (CheckoutState $s) => !$s->isTerminal(),
        );
        foreach ($nonTerminal as $from) {
            $builder->addTransition(new Transition(CheckoutTransition::ABANDON->value, $from->value, CheckoutState::ABANDONED->value));
            $builder->addTransition(new Transition(CheckoutTransition::EXPIRE->value, $from->value, CheckoutState::EXPIRED->value));
        }

        $definition = $builder->build();
        $workflow = new StateMachine($definition, new MethodMarkingStore(true, 'marking'), null, 'checkout');

        return new CheckoutStateMachine($workflow, $clock);
    }

    private function session(): CheckoutSession
    {
        return new CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
    }

    public function testHappyPath(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        $sm = $this->build($clock);
        $s = $this->session();

        $order = [
            CheckoutTransition::COMPLETE_PROJECT,
            CheckoutTransition::COMPLETE_PROPERTY,
            CheckoutTransition::COMPLETE_QUALIFICATION,
            CheckoutTransition::CONFIGURE_CART,
            CheckoutTransition::SELECT_APPOINTMENT,
            CheckoutTransition::COMPLETE_CUSTOMER_INFORMATION,
            CheckoutTransition::REQUEST_PAYMENT,
            CheckoutTransition::COMPLETE,
        ];
        foreach ($order as $t) {
            self::assertTrue($sm->can($s, $t), 'can '.$t->value);
            $sm->apply($s, $t);
        }
        self::assertSame(CheckoutState::COMPLETED, $s->state());
    }

    public function testCannotSkipSteps(): void
    {
        $sm = $this->build(new FrozenClock(new \DateTimeImmutable('2026-01-02')));
        $s = $this->session();
        self::assertFalse($sm->can($s, CheckoutTransition::COMPLETE));
        self::assertFalse($sm->can($s, CheckoutTransition::COMPLETE_PROPERTY));
    }

    public function testAbandonFromAnyNonTerminal(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-02'));
        $sm = $this->build($clock);
        $s = $this->session();
        $sm->apply($s, CheckoutTransition::COMPLETE_PROJECT);
        $sm->apply($s, CheckoutTransition::ABANDON);
        self::assertSame(CheckoutState::ABANDONED, $s->state());
        self::assertFalse($sm->can($s, CheckoutTransition::COMPLETE_PROPERTY));
    }

    public function testExpireFromStarted(): void
    {
        $sm = $this->build(new FrozenClock(new \DateTimeImmutable('2026-01-02')));
        $s = $this->session();
        $sm->apply($s, CheckoutTransition::EXPIRE);
        self::assertSame(CheckoutState::EXPIRED, $s->state());
    }

    public function testApplyUpdatesTimestamp(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-05 12:00'));
        $sm = $this->build($clock);
        $s = $this->session();
        $before = $s->updatedAt();
        $sm->apply($s, CheckoutTransition::COMPLETE_PROJECT);
        self::assertGreaterThan($before, $s->updatedAt());
        self::assertEquals($clock->now(), $s->updatedAt());
    }
}
