<?php

declare(strict_types=1);

namespace App\Appointment\Component;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Checkout\Service\CheckoutTokenGenerator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveArg;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;
use Symfony\Component\Uid\Ulid;

#[AsLiveComponent('AvailabilityCalendar')]
final class AvailabilityCalendarComponent
{
    use DefaultActionTrait;

    #[LiveProp]
    public string $checkoutToken;

    #[LiveProp(writable: true)]
    public string $currentMonth;

    #[LiveProp(writable: true)]
    public ?string $selectedDay = null;

    #[LiveProp(writable: true)]
    public ?string $selectedSlotId = null;

    public function __construct(
        private readonly AppointmentRepository $appointmentRepository,
        private readonly CheckoutSessionRepository $sessions,
        private readonly CheckoutTokenGenerator $tokens,
        private readonly EntityManagerInterface $em,
    ) {}

    public function mount(string $checkoutToken): void
    {
        $this->checkoutToken = $checkoutToken;
        $this->currentMonth = (new \DateTimeImmutable())->format('Y-m');

        $session = $this->resolveSession();
        if (null !== $session && null !== $session->heldAppointmentId()) {
            $heldId = $session->heldAppointmentId();
            $held = $this->appointmentRepository->findById($heldId);
            if (null !== $held && $held->isHeld() && !$held->isHoldExpired(new \DateTimeImmutable())) {
                $this->selectedSlotId = (string) $heldId;
                $this->currentMonth = $held->startAt()->format('Y-m');
                $this->selectedDay = $held->startAt()->format('Y-m-d');
            }
        }
    }

    #[LiveAction]
    public function selectDay(#[LiveArg] string $day): void
    {
        $this->selectedDay = $this->selectedDay === $day ? null : $day;
    }

    #[LiveAction]
    public function selectSlot(#[LiveArg] string $slotId): void
    {
        try {
            $slotUlid = Ulid::fromString($slotId);
        } catch (\InvalidArgumentException) {
            return;
        }

        $session = $this->resolveSession();
        if (null === $session) {
            return;
        }

        $now = new \DateTimeImmutable();

        // Release previous hold if any
        if (null !== $session->heldAppointmentId()) {
            $prev = $this->appointmentRepository->findById($session->heldAppointmentId());
            if (null !== $prev && $prev->isHeld()) {
                $prev->releaseHold();
                $this->appointmentRepository->save($prev);
            }
            $session->setHeldAppointmentId(null, $now);
        }

        // Hold the requested slot for 15 minutes
        $appointment = $this->appointmentRepository->findById($slotUlid);

        if (null === $appointment || $appointment->status() !== AppointmentStatus::AVAILABLE) {
            $this->em->flush();
            return;
        }

        $appointment->hold($now->modify('+15 minutes'));
        $this->appointmentRepository->save($appointment);
        $session->setHeldAppointmentId($slotUlid, $now);

        $this->em->flush();

        $this->selectedSlotId = (string) $appointment->id();
        $this->selectedDay = $appointment->startAt()->format('Y-m-d');
    }

    #[LiveAction]
    public function previousMonth(): void
    {
        $date = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth . '-01');
        $this->currentMonth = $date->modify('first day of previous month')->format('Y-m');
        $this->selectedDay = null;
    }

    #[LiveAction]
    public function nextMonth(): void
    {
        $date = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth . '-01');
        $this->currentMonth = $date->modify('first day of next month')->format('Y-m');
        $this->selectedDay = null;
    }

    public function getCalendarData(): array
    {
        $firstDay = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth . '-01')
            ->setTime(0, 0, 0);
        $lastDay = $firstDay->modify('last day of this month')->setTime(23, 59, 59);

        $available = $this->appointmentRepository->findAvailableSlots($firstDay, $lastDay);

        // Include the currently held slot in its day so it shows as selectable
        $heldInMonth = null;
        if (null !== $this->selectedSlotId) {
            try {
                $held = $this->appointmentRepository->findById(Ulid::fromString($this->selectedSlotId));
                if (null !== $held
                    && $held->isHeld()
                    && !$held->isHoldExpired(new \DateTimeImmutable())
                    && $held->startAt()->format('Y-m') === $this->currentMonth
                ) {
                    $heldInMonth = $held;
                }
            } catch (\InvalidArgumentException) {
                // Invalid ULID stored — ignore
            }
        }

        // Group by Y-m-d
        $slotsByDay = [];
        foreach ($available as $slot) {
            $slotsByDay[$slot->startAt()->format('Y-m-d')][] = $slot;
        }
        if (null !== $heldInMonth) {
            $heldDay = $heldInMonth->startAt()->format('Y-m-d');
            $existingIds = array_map(fn(Appointment $s) => (string) $s->id(), $slotsByDay[$heldDay] ?? []);
            if (!in_array((string) $heldInMonth->id(), $existingIds, true)) {
                array_unshift($slotsByDay[$heldDay], $heldInMonth);
            }
        }

        // French month label via IntlDateFormatter
        $formatter = new \IntlDateFormatter('fr_FR', \IntlDateFormatter::NONE, \IntlDateFormatter::NONE);
        $formatter->setPattern('MMMM yyyy');
        $monthLabel = ucfirst((string) $formatter->format($firstDay));

        return [
            'month_label'  => $monthLabel,
            'days_in_month' => (int) $firstDay->format('t'),
            'start_dow'    => (int) $firstDay->format('N'), // 1=Mon … 7=Sun
            'slots_by_day' => $slotsByDay,
            'today'        => (new \DateTimeImmutable())->format('Y-m-d'),
        ];
    }

    private function resolveSession(): ?\App\Checkout\Entity\CheckoutSession
    {
        return $this->sessions->findByTokenHash($this->tokens->hash($this->checkoutToken));
    }
}
