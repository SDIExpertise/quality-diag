<?php

declare(strict_types=1);

namespace App\Appointment\Entity;

use App\Appointment\Enum\AppointmentProposalStatus;
use App\Appointment\Repository\AppointmentProposalRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: AppointmentProposalRepository::class)]
#[ORM\Table(name: 'appointment_proposal')]
#[ORM\Index(name: 'appointment_proposal_request_idx', columns: ['appointment_request_id'])]
class AppointmentProposal
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: 'ulid')]
    private Ulid $appointmentRequestId;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $proposedStartAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $proposedEndAt;

    #[ORM\Column(type: Types::STRING, enumType: AppointmentProposalStatus::class, length: 16)]
    private AppointmentProposalStatus $status;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $sentAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $respondedAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        Ulid $appointmentRequestId,
        \DateTimeImmutable $proposedStartAt,
        \DateTimeImmutable $proposedEndAt,
    ) {
        $this->id                   = new Ulid();
        $this->appointmentRequestId = $appointmentRequestId;
        $this->proposedStartAt      = $proposedStartAt;
        $this->proposedEndAt        = $proposedEndAt;
        $this->status               = AppointmentProposalStatus::PENDING;
        $this->sentAt               = null;
        $this->respondedAt          = null;
        $this->createdAt            = new \DateTimeImmutable();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function appointmentRequestId(): Ulid
    {
        return $this->appointmentRequestId;
    }

    public function proposedStartAt(): \DateTimeImmutable
    {
        return $this->proposedStartAt;
    }

    public function proposedEndAt(): \DateTimeImmutable
    {
        return $this->proposedEndAt;
    }

    public function status(): AppointmentProposalStatus
    {
        return $this->status;
    }

    public function sentAt(): ?\DateTimeImmutable
    {
        return $this->sentAt;
    }

    public function respondedAt(): ?\DateTimeImmutable
    {
        return $this->respondedAt;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function send(): void
    {
        $this->status  = AppointmentProposalStatus::SENT;
        $this->sentAt  = new \DateTimeImmutable();
    }

    public function accept(): void
    {
        $this->status        = AppointmentProposalStatus::ACCEPTED;
        $this->respondedAt   = new \DateTimeImmutable();
    }

    public function refuse(): void
    {
        $this->status        = AppointmentProposalStatus::REFUSED;
        $this->respondedAt   = new \DateTimeImmutable();
    }

    public function withdraw(): void
    {
        $this->status = AppointmentProposalStatus::WITHDRAWN;
    }
}
