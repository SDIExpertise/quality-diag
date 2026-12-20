<?php

declare(strict_types=1);

namespace App\Checkout\MessageHandler;

use App\Appointment\Repository\AppointmentRepository;
use App\Appointment\Service\TemporaryLockService;
use App\Cart\Repository\CartRepository;
use App\Checkout\Enum\CheckoutTransition;
use App\Checkout\Message\ExpireCheckoutSessions;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Checkout\Service\CheckoutStateMachine;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final class ExpireCheckoutSessionsHandler
{
    public function __construct(
        private readonly CheckoutSessionRepository $sessions,
        private readonly CheckoutStateMachine $stateMachine,
        private readonly CartRepository $carts,
        private readonly AppointmentRepository $appointments,
        private readonly TemporaryLockService $lockService,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
    }

    public function __invoke(ExpireCheckoutSessions $message): int
    {
        $now = $this->clock->now();
        $expired = $this->sessions->findExpired($now, $message->batchSize);

        $count = 0;
        foreach ($expired as $session) {
            if (!$this->stateMachine->can($session, CheckoutTransition::EXPIRE)) {
                continue;
            }
            $this->stateMachine->apply($session, CheckoutTransition::EXPIRE);

            $cart = $this->carts->findByCheckoutSession($session->id());
            if (null !== $cart) {
                $cart->clear();
            }

            $appointmentId = $session->heldAppointmentId();
            if (null !== $appointmentId) {
                $appointment = $this->appointments->findById($appointmentId);
                if (null !== $appointment && $appointment->isHeld()) {
                    $this->lockService->cancel($appointment, false);
                }
            }

            ++$count;
        }

        if ($count > 0) {
            $this->em->flush();
        }

        return $count;
    }
}
