<?php

declare(strict_types=1);

namespace App\Appointment\Entity;

use App\Appointment\Dto\PreferredSlot;
use App\Appointment\Enum\AppointmentRequestStatus;
use App\Appointment\Repository\AppointmentRequestRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: AppointmentRequestRepository::class)]
#[ORM\Table(name: 'appointment_request')]
#[ORM\Index(name: 'appointment_request_status_idx', columns: ['status'])]
#[ORM\Index(name: 'appointment_request_customer_idx', columns: ['customer_id'])]
class AppointmentRequest
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $orderId;

    #[ORM\Column(type: 'ulid')]
    private Ulid $customerId;

    #[ORM\Column(type: Types::STRING, enumType: AppointmentRequestStatus::class, length: 24)]
    private AppointmentRequestStatus $status;

    #[ORM\Column(type: Types::JSON)]
    private array $preferredSlots;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $internalComment;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    /**
     * @param PreferredSlot[] $preferredSlots
     */
    public function __construct(
        Ulid $customerId,
        array $preferredSlots,
        ?Ulid $orderId = null,
    ) {
        $this->id              = new Ulid();
        $this->customerId      = $customerId;
        $this->orderId         = $orderId;
        $this->status          = AppointmentRequestStatus::PENDING_PROPOSAL;
        $this->preferredSlots  = array_map(fn(PreferredSlot $s) => $s->jsonSerialize(), $preferredSlots);
        $this->internalComment = null;
        $this->createdAt       = new \DateTimeImmutable();
        $this->updatedAt       = new \DateTimeImmutable();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function orderId(): ?Ulid
    {
        return $this->orderId;
    }

    public function customerId(): Ulid
    {
        return $this->customerId;
    }

    public function status(): AppointmentRequestStatus
    {
        return $this->status;
    }

    /** @return PreferredSlot[] */
    public function preferredSlots(): array
    {
        return array_map(fn(array $data) => PreferredSlot::fromArray($data), $this->preferredSlots);
    }

    public function internalComment(): ?string
    {
        return $this->internalComment;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function attachOrder(Ulid $orderId): void
    {
        $this->orderId    = $orderId;
        $this->updatedAt  = new \DateTimeImmutable();
    }

    public function markProposalSent(): void
    {
        $this->status    = AppointmentRequestStatus::PROPOSAL_SENT;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function confirm(): void
    {
        $this->status    = AppointmentRequestStatus::CONFIRMED;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function resetToPendingProposal(): void
    {
        $this->status    = AppointmentRequestStatus::PENDING_PROPOSAL;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function cancel(): void
    {
        $this->status    = AppointmentRequestStatus::CANCELLED;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function addInternalComment(string $comment): void
    {
        $this->internalComment = $comment;
        $this->updatedAt       = new \DateTimeImmutable();
    }

    /** @param PreferredSlot[] $slots */
    public function updatePreferredSlots(array $slots): void
    {
        $this->preferredSlots = array_map(fn(PreferredSlot $s) => $s->jsonSerialize(), $slots);
        $this->updatedAt      = new \DateTimeImmutable();
    }
}
