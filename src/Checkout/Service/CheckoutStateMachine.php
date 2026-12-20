<?php

declare(strict_types=1);

namespace App\Checkout\Service;

use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutTransition;
use App\Shared\Clock\ClockInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Workflow\WorkflowInterface;

final class CheckoutStateMachine
{
    public function __construct(
        #[Autowire(service: 'state_machine.checkout')]
        private readonly WorkflowInterface $workflow,
        private readonly ClockInterface $clock,
    ) {
    }

    public function can(CheckoutSession $session, CheckoutTransition $transition): bool
    {
        return $this->workflow->can($session, $transition->value);
    }

    public function apply(CheckoutSession $session, CheckoutTransition $transition): void
    {
        $this->workflow->apply($session, $transition->value);
        $session->touchUpdated($this->clock->now());
    }
}
