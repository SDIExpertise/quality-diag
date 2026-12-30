<?php

declare(strict_types=1);

namespace App\Order\Workflow;

use App\Order\Entity\Order;
use App\Order\Repository\OrderRepository;
use App\Shared\Clock\ClockInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Workflow\WorkflowInterface;

/**
 * Façade applicative autour de la machine à états Order (PRD §16.2).
 *
 * Chaque méthode publique représente une action métier nommée. Les gardiens
 * métier (paiement OK, rendez-vous attribué…) sont vérifiés ici ; la machine
 * à états garantit la cohérence de la transition.
 */
final class OrderWorkflow
{
    public function __construct(
        #[Autowire(service: 'state_machine.order')]
        private readonly WorkflowInterface $orderWorkflow,
        private readonly OrderRepository $orderRepository,
        private readonly ClockInterface $clock,
    ) {
    }

    /**
     * Confirme la commande (après paiement Mode A, ou appel admin).
     * Ne touche pas à paymentStatus — c'est Payment qui le fait avant d'appeler ici.
     */
    public function confirm(Order $order): void
    {
        $this->apply($order, 'confirm');
        $order->markConfirmedAt($this->clock->now());
        $this->orderRepository->save($order, true);
    }

    /** Marque le rendez-vous planifié (déclenchée par Assignment). */
    public function schedule(Order $order): void
    {
        $this->apply($order, 'schedule');
        $this->orderRepository->save($order, true);
    }

    /** Démarre la prestation (technicien sur le terrain). */
    public function start(Order $order): void
    {
        $this->apply($order, 'start');
        $this->orderRepository->save($order, true);
    }

    /** Clôture la prestation. */
    public function complete(Order $order): void
    {
        $this->apply($order, 'complete');
        $this->orderRepository->save($order, true);
    }

    /** Annule la commande depuis tout état non terminal. */
    public function cancel(Order $order): void
    {
        $this->apply($order, 'cancel');
        $this->orderRepository->save($order, true);
    }

    public function can(Order $order, string $transition): bool
    {
        return $this->orderWorkflow->can($order, $transition);
    }

    private function apply(Order $order, string $transition): void
    {
        if (!$this->orderWorkflow->can($order, $transition)) {
            throw new \DomainException(sprintf(
                'Cannot apply transition "%s" on Order "%s" in state "%s".',
                $transition,
                $order->reference(),
                $order->status()->value,
            ));
        }

        $this->orderWorkflow->apply($order, $transition);
    }
}
