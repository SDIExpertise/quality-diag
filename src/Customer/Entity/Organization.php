<?php

declare(strict_types=1);

namespace App\Customer\Entity;

use App\Customer\Enum\OrganizationStatus;
use App\Customer\Repository\OrganizationRepository;
use App\Shared\Address\Address;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: OrganizationRepository::class)]
#[ORM\Table(name: 'organization')]
class Organization
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $legalName;

    #[ORM\Column(type: Types::STRING, length: 50, nullable: true)]
    private ?string $registrationNumber;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    private ?array $billingAddress;

    #[ORM\Column(type: Types::STRING, length: 180, nullable: true)]
    private ?string $billingEmail;

    #[ORM\Column(type: Types::STRING, length: 30, nullable: true)]
    private ?string $phone;

    #[ORM\Column(type: Types::STRING, length: 20, enumType: OrganizationStatus::class)]
    private OrganizationStatus $status;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    public function __construct(
        string $legalName,
        \DateTimeImmutable $createdAt,
        ?string $registrationNumber = null,
    ) {
        if ('' === trim($legalName)) {
            throw new \InvalidArgumentException('Organization legalName must not be empty.');
        }

        $this->id                 = new Ulid();
        $this->legalName          = trim($legalName);
        $this->registrationNumber = $registrationNumber !== null ? trim($registrationNumber) : null;
        $this->billingAddress     = null;
        $this->billingEmail       = null;
        $this->phone              = null;
        $this->status             = OrganizationStatus::ACTIVE;
        $this->createdAt          = $createdAt;
        $this->updatedAt          = $createdAt;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function legalName(): string
    {
        return $this->legalName;
    }

    public function registrationNumber(): ?string
    {
        return $this->registrationNumber;
    }

    public function billingAddress(): ?Address
    {
        if (null === $this->billingAddress) {
            return null;
        }

        return new Address(
            $this->billingAddress['street'],
            $this->billingAddress['postalCode'],
            $this->billingAddress['city'],
            $this->billingAddress['country'],
        );
    }

    public function billingEmail(): ?string
    {
        return $this->billingEmail;
    }

    public function phone(): ?string
    {
        return $this->phone;
    }

    public function status(): OrganizationStatus
    {
        return $this->status;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function updateBillingAddress(?Address $address, \DateTimeImmutable $at): void
    {
        $this->billingAddress = $address !== null ? [
            'street'     => $address->street,
            'postalCode' => $address->postalCode,
            'city'       => $address->city,
            'country'    => $address->country,
        ] : null;
        $this->updatedAt = $at;
    }

    public function updateContact(?string $billingEmail, ?string $phone, \DateTimeImmutable $at): void
    {
        $this->billingEmail = $billingEmail !== null ? strtolower(trim($billingEmail)) : null;
        $this->phone        = $phone !== null ? trim($phone) : null;
        $this->updatedAt    = $at;
    }

    public function suspend(\DateTimeImmutable $at): void
    {
        $this->status    = OrganizationStatus::SUSPENDED;
        $this->updatedAt = $at;
    }

    public function reactivate(\DateTimeImmutable $at): void
    {
        $this->status    = OrganizationStatus::ACTIVE;
        $this->updatedAt = $at;
    }

    public function deactivate(\DateTimeImmutable $at): void
    {
        $this->status    = OrganizationStatus::INACTIVE;
        $this->updatedAt = $at;
    }
}
