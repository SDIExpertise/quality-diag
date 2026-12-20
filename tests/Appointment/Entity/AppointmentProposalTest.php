<?php

declare(strict_types=1);

namespace App\Tests\Appointment\Entity;

use App\Appointment\Entity\AppointmentProposal;
use App\Appointment\Enum\AppointmentProposalStatus;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class AppointmentProposalTest extends TestCase
{
    private static function makeProposal(): AppointmentProposal
    {
        return new AppointmentProposal(
            new Ulid(),
            new \DateTimeImmutable('2027-03-15 09:00:00'),
            new \DateTimeImmutable('2027-03-15 11:00:00'),
        );
    }

    public function testDefaultsOnConstruction(): void
    {
        $proposal = self::makeProposal();

        self::assertInstanceOf(Ulid::class, $proposal->id());
        self::assertSame(AppointmentProposalStatus::PENDING, $proposal->status());
        self::assertNull($proposal->sentAt());
        self::assertNull($proposal->respondedAt());
        self::assertInstanceOf(\DateTimeImmutable::class, $proposal->createdAt());
    }

    public function testSendTransitionsToSentAndSetsSentAt(): void
    {
        $proposal = self::makeProposal();
        $proposal->send();

        self::assertSame(AppointmentProposalStatus::SENT, $proposal->status());
        self::assertInstanceOf(\DateTimeImmutable::class, $proposal->sentAt());
    }

    public function testAcceptTransitionsToAcceptedAndSetsRespondedAt(): void
    {
        $proposal = self::makeProposal();
        $proposal->send();
        $proposal->accept();

        self::assertSame(AppointmentProposalStatus::ACCEPTED, $proposal->status());
        self::assertInstanceOf(\DateTimeImmutable::class, $proposal->respondedAt());
    }

    public function testRefuseTransitionsToRefusedAndSetsRespondedAt(): void
    {
        $proposal = self::makeProposal();
        $proposal->send();
        $proposal->refuse();

        self::assertSame(AppointmentProposalStatus::REFUSED, $proposal->status());
        self::assertInstanceOf(\DateTimeImmutable::class, $proposal->respondedAt());
    }

    public function testWithdrawTransitionsToWithdrawn(): void
    {
        $proposal = self::makeProposal();
        $proposal->withdraw();

        self::assertSame(AppointmentProposalStatus::WITHDRAWN, $proposal->status());
    }

    public function testProposedTimesAreAccessible(): void
    {
        $start    = new \DateTimeImmutable('2027-03-15 09:00:00');
        $end      = new \DateTimeImmutable('2027-03-15 11:00:00');
        $proposal = new AppointmentProposal(new Ulid(), $start, $end);

        self::assertSame($start, $proposal->proposedStartAt());
        self::assertSame($end, $proposal->proposedEndAt());
    }

    public function testEachProposalHasUniqueId(): void
    {
        $requestId = new Ulid();
        $start     = new \DateTimeImmutable('2027-03-15 09:00:00');
        $end       = new \DateTimeImmutable('2027-03-15 11:00:00');

        $a = new AppointmentProposal($requestId, $start, $end);
        $b = new AppointmentProposal($requestId, $start, $end);

        self::assertFalse($a->id()->equals($b->id()));
    }
}
