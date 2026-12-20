<?php

declare(strict_types=1);

namespace App\Checkout\Entity;

use App\Checkout\Enum\CheckoutState;
use App\Checkout\Enum\CheckoutStep;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Customer\Entity\Customer;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CheckoutSessionRepository::class)]
#[ORM\Table(name: 'checkout_session')]
#[ORM\UniqueConstraint(name: 'checkout_session_token_hash_uniq', columns: ['token_hash'])]
#[ORM\Index(name: 'checkout_session_customer_idx', columns: ['customer_id'])]
#[ORM\Index(name: 'checkout_session_state_idx', columns: ['state'])]
#[ORM\Index(name: 'checkout_session_expires_at_idx', columns: ['expires_at'])]
#[ORM\Index(name: 'checkout_session_held_idx', columns: ['held_appointment_id'])]
class CheckoutSession
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 64)]
    private string $tokenHash;

    #[ORM\ManyToOne(targetEntity: Customer::class)]
    #[ORM\JoinColumn(name: 'customer_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Customer $customer;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $projectId;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $propertyId;

    #[ORM\Column(type: Types::STRING, enumType: CheckoutStep::class, length: 32)]
    private CheckoutStep $currentStep;

    #[ORM\Column(type: Types::STRING, enumType: CheckoutState::class, length: 48)]
    private CheckoutState $state;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $expiresAt;

    #[ORM\Column(type: Types::STRING, length: 64, nullable: true)]
    private ?string $pricingVersion;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $pricingStale;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $heldAppointmentId;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    public function __construct(
        string $tokenHash,
        \DateTimeImmutable $createdAt,
        \DateTimeImmutable $expiresAt,
        ?Customer $customer = null,
        ?string $pricingVersion = null,
    ) {
        if ('' === trim($tokenHash)) {
            throw new \InvalidArgumentException('Token hash must not be empty.');
        }
        if ($expiresAt <= $createdAt) {
            throw new \InvalidArgumentException('expiresAt must be strictly after createdAt.');
        }

        $this->id = new Ulid();
        $this->tokenHash = $tokenHash;
        $this->customer = $customer;
        $this->projectId = null;
        $this->propertyId = null;
        $this->currentStep = CheckoutStep::PROJECT;
        $this->state = CheckoutState::STARTED;
        $this->expiresAt = $expiresAt;
        $this->pricingVersion = $pricingVersion;
        $this->pricingStale = false;
        $this->heldAppointmentId = null;
        $this->createdAt = $createdAt;
        $this->updatedAt = $createdAt;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function tokenHash(): string
    {
        return $this->tokenHash;
    }

    public function customer(): ?Customer
    {
        return $this->customer;
    }

    public function attachCustomer(Customer $customer, \DateTimeImmutable $at): void
    {
        $this->customer = $customer;
        $this->updatedAt = $at;
    }

    public function projectId(): ?Ulid
    {
        return $this->projectId;
    }

    public function setProjectId(Ulid $projectId, \DateTimeImmutable $at): void
    {
        $this->projectId = $projectId;
        $this->updatedAt = $at;
    }

    public function propertyId(): ?Ulid
    {
        return $this->propertyId;
    }

    public function setPropertyId(Ulid $propertyId, \DateTimeImmutable $at): void
    {
        $this->propertyId = $propertyId;
        $this->updatedAt = $at;
    }

    public function currentStep(): CheckoutStep
    {
        return $this->currentStep;
    }

    public function advanceStep(CheckoutStep $step, \DateTimeImmutable $at): void
    {
        $this->currentStep = $step;
        $this->updatedAt = $at;
    }

    public function state(): CheckoutState
    {
        return $this->state;
    }

    /**
     * Marking accessors consumed by the Symfony workflow (method marking store).
     * Domain code should go through CheckoutStateMachine, not these setters.
     */
    public function getMarking(): string
    {
        return $this->state->value;
    }

    public function setMarking(string $marking, array $context = []): void
    {
        $this->state = CheckoutState::from($marking);
    }

    public function touchUpdated(\DateTimeImmutable $at): void
    {
        $this->updatedAt = $at;
    }

    public function expiresAt(): \DateTimeImmutable
    {
        return $this->expiresAt;
    }

    public function extendExpiration(\DateTimeImmutable $expiresAt, \DateTimeImmutable $at): void
    {
        if ($expiresAt <= $at) {
            throw new \InvalidArgumentException('expiresAt must be in the future.');
        }
        $this->expiresAt = $expiresAt;
        $this->updatedAt = $at;
    }

    public function isExpired(\DateTimeImmutable $now): bool
    {
        return $now >= $this->expiresAt;
    }

    public function pricingVersion(): ?string
    {
        return $this->pricingVersion;
    }

    public function updatePricingVersion(?string $pricingVersion, \DateTimeImmutable $at): void
    {
        $this->pricingVersion = $pricingVersion;
        $this->pricingStale = false;
        $this->updatedAt = $at;
    }

    public function pricingStale(): bool
    {
        return $this->pricingStale;
    }

    public function markPricingStale(\DateTimeImmutable $at): void
    {
        $this->pricingStale = true;
        $this->updatedAt = $at;
    }

    public function heldAppointmentId(): ?Ulid
    {
        return $this->heldAppointmentId;
    }

    public function setHeldAppointmentId(?Ulid $id, \DateTimeImmutable $at): void
    {
        $this->heldAppointmentId = $id;
        $this->updatedAt = $at;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }
}
