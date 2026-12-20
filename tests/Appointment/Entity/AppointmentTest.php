<?php

declare(strict_types=1);

namespace App\Tests\Appointment\Entity;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentAssignmentStatus;
use App\Appointment\Enum\AppointmentStatus;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class AppointmentTest extends TestCase
{
    private static function makeAppointment(?Ulid $orderId = null): Appointment
    {
        $start = new \DateTimeImmutable('2027-03-15 09:00:00');
        $end   = new \DateTimeImmutable('2027-03-15 11:00:00');

        return new Appointment($start, $end, $orderId);
    }

    public function testDefaultsOnConstruction(): void
    {
        $appointment = self::makeAppointment();

        self::assertInstanceOf(Ulid::class, $appointment->id());
        self::assertSame(AppointmentStatus::CONFIRMED, $appointment->status());
        self::assertSame(AppointmentAssignmentStatus::UNASSIGNED, $appointment->assignmentStatus());
        self::assertNull($appointment->diagnosticianId());
        self::assertNull($appointment->holdExpiresAt());
        self::assertNull($appointment->location());
        self::assertInstanceOf(\DateTimeImmutable::class, $appointment->createdAt());
    }

    public function testConstructionWithOrderId(): void
    {
        $orderId     = new Ulid();
        $appointment = self::makeAppointment($orderId);

        self::assertTrue($orderId->equals($appointment->orderId()));
    }

    public function testHoldSetsStatusAndExpiry(): void
    {
        $appointment = self::makeAppointment();
        $until       = new \DateTimeImmutable('+30 minutes');

        $appointment->hold($until);

        self::assertSame(AppointmentStatus::HELD, $appointment->status());
        self::assertSame($until, $appointment->holdExpiresAt());
        self::assertTrue($appointment->isHeld());
    }

    public function testReleaseHoldRestoresConfirmedStatus(): void
    {
        $appointment = self::makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));
        $appointment->releaseHold();

        self::assertSame(AppointmentStatus::CONFIRMED, $appointment->status());
        self::assertNull($appointment->holdExpiresAt());
        self::assertFalse($appointment->isHeld());
    }

    public function testIsHoldExpiredReturnsTrueWhenPastExpiry(): void
    {
        $appointment = self::makeAppointment();
        $appointment->hold(new \DateTimeImmutable('-1 minute'));

        self::assertTrue($appointment->isHoldExpired(new \DateTimeImmutable()));
    }

    public function testIsHoldExpiredReturnsFalseWhenNotExpired(): void
    {
        $appointment = self::makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));

        self::assertFalse($appointment->isHoldExpired(new \DateTimeImmutable()));
    }

    public function testIsNotHeldWhenStatusIsConfirmed(): void
    {
        $appointment = self::makeAppointment();

        self::assertFalse($appointment->isHeld());
    }

    public function testAssignDiagnosticianFirstTime(): void
    {
        $appointment     = self::makeAppointment();
        $diagnosticianId = new Ulid();

        $appointment->assignDiagnostician($diagnosticianId);

        self::assertTrue($diagnosticianId->equals($appointment->diagnosticianId()));
        self::assertSame(AppointmentAssignmentStatus::ASSIGNED, $appointment->assignmentStatus());
    }

    public function testReassignDiagnosticianChangesStatusToReassigned(): void
    {
        $appointment = self::makeAppointment();
        $appointment->assignDiagnostician(new Ulid());
        $appointment->assignDiagnostician(new Ulid());

        self::assertSame(AppointmentAssignmentStatus::REASSIGNED, $appointment->assignmentStatus());
    }

    public function testReschedule(): void
    {
        $appointment = self::makeAppointment();
        $newStart    = new \DateTimeImmutable('2027-03-20 10:00:00');
        $newEnd      = new \DateTimeImmutable('2027-03-20 12:00:00');

        $appointment->reschedule($newStart, $newEnd);

        self::assertSame(AppointmentStatus::RESCHEDULED, $appointment->status());
        self::assertSame($newStart, $appointment->startAt());
        self::assertSame($newEnd, $appointment->endAt());
    }

    public function testCancelSetsStatusAndClearsHold(): void
    {
        $appointment = self::makeAppointment();
        $appointment->hold(new \DateTimeImmutable('+30 minutes'));
        $appointment->cancel();

        self::assertSame(AppointmentStatus::CANCELLED, $appointment->status());
        self::assertNull($appointment->holdExpiresAt());
    }

    public function testComplete(): void
    {
        $appointment = self::makeAppointment();
        $appointment->complete();

        self::assertSame(AppointmentStatus::COMPLETED, $appointment->status());
    }

    public function testAttachOrder(): void
    {
        $appointment = self::makeAppointment();
        $orderId     = new Ulid();

        $appointment->attachOrder($orderId);

        self::assertTrue($orderId->equals($appointment->orderId()));
    }

    public function testUpdateLocation(): void
    {
        $appointment = self::makeAppointment();
        $appointment->updateLocation('15 rue de la Paix, 75001 Paris');

        self::assertSame('15 rue de la Paix, 75001 Paris', $appointment->location());
    }

    public function testEachAppointmentHasUniqueId(): void
    {
        $a = self::makeAppointment();
        $b = self::makeAppointment();

        self::assertFalse($a->id()->equals($b->id()));
    }
}
