<?php

declare(strict_types=1);

namespace App\Appointment\Service;

use App\Appointment\Entity\Appointment;
use App\Appointment\Repository\AppointmentRepository;

final class TemporaryLockService
{
    public function __construct(
        private readonly AppointmentRepository $appointmentRepository,
    ) {}

    public function hold(Appointment $appointment, \DateTimeImmutable $until, bool $flush = true): void
    {
        $appointment->hold($until);
        $this->appointmentRepository->save($appointment, $flush);
    }

    public function release(Appointment $appointment, bool $flush = true): void
    {
        $appointment->releaseHold();
        $this->appointmentRepository->save($appointment, $flush);
    }

    /** Cancels a hold and returns the slot to available (use on session expiry). */
    public function cancel(Appointment $appointment, bool $flush = true): void
    {
        $appointment->cancelHold();
        $this->appointmentRepository->save($appointment, $flush);
    }

    public function isHeld(Appointment $appointment): bool
    {
        return $appointment->isHeld();
    }

    public function isExpired(Appointment $appointment): bool
    {
        return $appointment->isHoldExpired(new \DateTimeImmutable());
    }

    /** Release all holds that have passed their expiry. */
    public function releaseExpiredHolds(): int
    {
        $now     = new \DateTimeImmutable();
        $expired = $this->appointmentRepository->findExpiredHolds($now);

        foreach ($expired as $appointment) {
            $appointment->releaseHold();
            $this->appointmentRepository->save($appointment);
        }

        if ($expired !== []) {
            $this->appointmentRepository->getEntityManager()->flush();
        }

        return count($expired);
    }
}
