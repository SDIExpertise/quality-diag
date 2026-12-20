<?php

declare(strict_types=1);

namespace App\Tests\Appointment\Service;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Appointment\Service\TemporaryLockService;
use PHPUnit\Framework\TestCase;

final class TemporaryLockServiceTest extends TestCase
{
    private function makeService(): TemporaryLockService
    {
        return new TemporaryLockService($this->createStub(AppointmentRepository::class));
    }

    private function makeAppointment(): Appointment
    {
        return new Appointment(
            new \DateTimeImmutable('2027-03-15 09:00:00'),
            new \DateTimeImmutable('2027-03-15 11:00:00'),
        );
    }

    public function testHoldSetsHeldStatusAndPersists(): void
    {
        $repo        = $this->createMock(AppointmentRepository::class);
        $service     = new TemporaryLockService($repo);
        $appointment = $this->makeAppointment();
        $until       = new \DateTimeImmutable('+30 minutes');

        $repo->expects(self::once())->method('save');

        $service->hold($appointment, $until);

        self::assertSame(AppointmentStatus::HELD, $appointment->status());
        self::assertSame($until, $appointment->holdExpiresAt());
    }

    public function testReleaseRestoresStatusAndPersists(): void
    {
        $repo        = $this->createMock(AppointmentRepository::class);
        $service     = new TemporaryLockService($repo);
        $appointment = $this->makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));

        $repo->expects(self::once())->method('save');

        $service->release($appointment);

        self::assertSame(AppointmentStatus::CONFIRMED, $appointment->status());
        self::assertNull($appointment->holdExpiresAt());
    }

    public function testIsHeldReturnsTrueForHeldAppointment(): void
    {
        $appointment = $this->makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));

        self::assertTrue($this->makeService()->isHeld($appointment));
    }

    public function testIsHeldReturnsFalseForConfirmedAppointment(): void
    {
        $appointment = $this->makeAppointment();

        self::assertFalse($this->makeService()->isHeld($appointment));
    }

    public function testIsExpiredReturnsTrueWhenHoldIsPast(): void
    {
        $appointment = $this->makeAppointment();
        $appointment->hold(new \DateTimeImmutable('-1 minute'));

        self::assertTrue($this->makeService()->isExpired($appointment));
    }

    public function testIsExpiredReturnsFalseWhenHoldIsActive(): void
    {
        $appointment = $this->makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));

        self::assertFalse($this->makeService()->isExpired($appointment));
    }

    public function testIsExpiredReturnsFalseWhenNoHold(): void
    {
        $appointment = $this->makeAppointment();

        self::assertFalse($this->makeService()->isExpired($appointment));
    }
}
