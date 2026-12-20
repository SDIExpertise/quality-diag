<?php

declare(strict_types=1);

namespace App\Appointment\Entity;

use App\Appointment\Enum\AppointmentAssignmentStatus;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: AppointmentRepository::class)]
#[ORM\Table(name: 'appointment')]
#[ORM\Index(name: 'appointment_status_idx', columns: ['status'])]
class Appointment
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $orderId;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $diagnosticianId;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $startAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $endAt;

    #[ORM\Column(type: Types::STRING, enumType: AppointmentStatus::class, length: 16)]
    private AppointmentStatus $status;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $holdExpiresAt;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $location;

    #[ORM\Column(type: Types::STRING, enumType: AppointmentAssignmentStatus::class, length: 16)]
    private AppointmentAssignmentStatus $assignmentStatus;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        \DateTimeImmutable $startAt,
        \DateTimeImmutable $endAt,
        ?Ulid $orderId = null,
        ?string $location = null,
    ) {
        $this->id               = new Ulid();
        $this->startAt          = $startAt;
        $this->endAt            = $endAt;
        $this->orderId          = $orderId;
        $this->diagnosticianId  = null;
        $this->status           = AppointmentStatus::CONFIRMED;
        $this->holdExpiresAt    = null;
        $this->location         = $location;
        $this->assignmentStatus = AppointmentAssignmentStatus::UNASSIGNED;
        $this->createdAt        = new \DateTimeImmutable();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function orderId(): ?Ulid
    {
        return $this->orderId;
    }

    public function diagnosticianId(): ?Ulid
    {
        return $this->diagnosticianId;
    }

    public function startAt(): \DateTimeImmutable
    {
        return $this->startAt;
    }

    public function endAt(): \DateTimeImmutable
    {
        return $this->endAt;
    }

    public function status(): AppointmentStatus
    {
        return $this->status;
    }

    public function holdExpiresAt(): ?\DateTimeImmutable
    {
        return $this->holdExpiresAt;
    }

    public function location(): ?string
    {
        return $this->location;
    }

    public function assignmentStatus(): AppointmentAssignmentStatus
    {
        return $this->assignmentStatus;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function hold(\DateTimeImmutable $until): void
    {
        $this->status        = AppointmentStatus::HELD;
        $this->holdExpiresAt = $until;
    }

    public function releaseHold(): void
    {
        $this->status        = AppointmentStatus::CONFIRMED;
        $this->holdExpiresAt = null;
    }

    public function cancelHold(): void
    {
        $this->status        = AppointmentStatus::AVAILABLE;
        $this->holdExpiresAt = null;
    }

    public function isHeld(): bool
    {
        return $this->status === AppointmentStatus::HELD && $this->holdExpiresAt !== null;
    }

    public function isHoldExpired(\DateTimeImmutable $now): bool
    {
        return $this->holdExpiresAt !== null && $now > $this->holdExpiresAt;
    }

    public function assignDiagnostician(Ulid $diagnosticianId): void
    {
        $previous               = $this->diagnosticianId;
        $this->diagnosticianId  = $diagnosticianId;
        $this->assignmentStatus = $previous !== null
            ? AppointmentAssignmentStatus::REASSIGNED
            : AppointmentAssignmentStatus::ASSIGNED;
    }

    public function reschedule(\DateTimeImmutable $startAt, \DateTimeImmutable $endAt): void
    {
        $this->startAt  = $startAt;
        $this->endAt    = $endAt;
        $this->status   = AppointmentStatus::RESCHEDULED;
    }

    public function cancel(): void
    {
        $this->status        = AppointmentStatus::CANCELLED;
        $this->holdExpiresAt = null;
    }

    public function complete(): void
    {
        $this->status = AppointmentStatus::COMPLETED;
    }

    public function attachOrder(Ulid $orderId): void
    {
        $this->orderId = $orderId;
    }

    public function updateLocation(?string $location): void
    {
        $this->location = $location;
    }
}
