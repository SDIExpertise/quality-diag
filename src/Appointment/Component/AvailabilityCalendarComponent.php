<?php

declare(strict_types=1);

namespace App\Appointment\Component;

use App\Appointment\Repository\AppointmentRepository;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Checkout\Service\CheckoutTokenGenerator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveArg;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

/**
 * Calendrier de prise de rendez-vous — mode créneaux ouverts (lun–sam à partir de J+1).
 * Émet <input type="hidden" name="open_slot" value="YYYY-MM-DD|HH:MM|HH:MM"> dans le <form> parent.
 */
#[AsLiveComponent('AvailabilityCalendar')]
final class AvailabilityCalendarComponent
{
    use DefaultActionTrait;

    /** @var list<array{start: string, end: string, label: string}> */
    public const array OPEN_SLOTS = [
        ['start' => '09:00', 'end' => '11:00', 'label' => '9h – 11h'],
        ['start' => '11:00', 'end' => '13:00', 'label' => '11h – 13h'],
        ['start' => '15:00', 'end' => '17:00', 'label' => '15h – 17h'],
    ];

    private const array MONTHS_FR = [
        1 => 'Janvier', 2 => 'Février', 3 => 'Mars', 4 => 'Avril',
        5 => 'Mai', 6 => 'Juin', 7 => 'Juillet', 8 => 'Août',
        9 => 'Septembre', 10 => 'Octobre', 11 => 'Novembre', 12 => 'Décembre',
    ];

    #[LiveProp]
    public string $checkoutToken = '';

    #[LiveProp(writable: true)]
    public string $currentMonth = '';

    #[LiveProp(writable: true)]
    public ?string $selectedDay = null;

    #[LiveProp(writable: true)]
    public ?string $selectedOpenSlot = null;

    public function __construct(
        private readonly AppointmentRepository $appointmentRepository,
        private readonly CheckoutSessionRepository $sessions,
        private readonly CheckoutTokenGenerator $tokens,
        private readonly EntityManagerInterface $em,
    ) {
    }

    public function mount(string $checkoutToken = ''): void
    {
        $this->checkoutToken = $checkoutToken;
        $firstOpen = $this->firstOpenDay(new \DateTimeImmutable('today'));
        $this->currentMonth = $firstOpen->format('Y-m');
        $this->selectedDay = $firstOpen->format('Y-m-d');
        $this->selectedOpenSlot = sprintf('%s|%s|%s', $this->selectedDay, self::OPEN_SLOTS[0]['start'], self::OPEN_SLOTS[0]['end']);
    }

    #[LiveAction]
    public function selectDay(#[LiveArg] string $day): void
    {
        $this->selectedDay = $day;
        $this->selectedOpenSlot = sprintf('%s|%s|%s', $day, self::OPEN_SLOTS[0]['start'], self::OPEN_SLOTS[0]['end']);
    }

    #[LiveAction]
    public function selectOpenSlot(#[LiveArg] string $slot): void
    {
        $this->selectedOpenSlot = $slot;
        $parts = explode('|', $slot);
        if (isset($parts[0]) && '' !== $parts[0]) {
            $this->selectedDay = $parts[0];
        }
    }

    #[LiveAction]
    public function previousMonth(): void
    {
        $date = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth.'-01');
        if (false === $date) {
            return;
        }
        $prev = $date->modify('first day of previous month');
        $min = new \DateTimeImmutable('first day of this month');
        $this->currentMonth = ($prev < $min ? $min : $prev)->format('Y-m');
    }

    #[LiveAction]
    public function nextMonth(): void
    {
        $date = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth.'-01');
        if (false === $date) {
            return;
        }
        $this->currentMonth = $date->modify('first day of next month')->format('Y-m');
    }

    /** @return array<string, mixed> */
    public function getCalendarData(): array
    {
        $today = new \DateTimeImmutable('today');
        $minDay = $today->modify('+1 day');
        $maxDay = $today->modify('+60 days');

        $firstOfMonth = \DateTimeImmutable::createFromFormat('Y-m-d', $this->currentMonth.'-01')
            ?: new \DateTimeImmutable('first day of this month');
        $daysInMonth = (int) $firstOfMonth->format('t');
        $startDow = (int) $firstOfMonth->format('N'); // 1=Mon..7=Sun

        $openDays = [];
        for ($d = 1; $d <= $daysInMonth; ++$d) {
            $date = $firstOfMonth->setDate((int) $firstOfMonth->format('Y'), (int) $firstOfMonth->format('m'), $d);
            $dow = (int) $date->format('N');
            // Lun–Sam ouverts de J+1 à J+60
            if ($dow <= 6 && $date >= $minDay && $date <= $maxDay) {
                $openDays[$date->format('Y-m-d')] = true;
            }
        }

        $monthNum = (int) $firstOfMonth->format('n');

        return [
            'month_label' => sprintf('%s %s', self::MONTHS_FR[$monthNum] ?? $firstOfMonth->format('F'), $firstOfMonth->format('Y')),
            'days_in_month' => $daysInMonth,
            'start_dow' => $startDow,
            'today' => $today->format('Y-m-d'),
            'open_days' => $openDays,
            'slots' => self::OPEN_SLOTS,
        ];
    }

    private function firstOpenDay(\DateTimeImmutable $today): \DateTimeImmutable
    {
        $candidate = $today->modify('+1 day');
        while (7 === (int) $candidate->format('N')) {
            $candidate = $candidate->modify('+1 day');
        }

        return $candidate;
    }
}
