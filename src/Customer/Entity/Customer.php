<?php

declare(strict_types=1);

namespace App\Customer\Entity;

use App\Customer\Enum\CustomerType;
use App\Customer\Repository\CustomerRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CustomerRepository::class)]
#[ORM\Table(name: 'customer')]
#[ORM\UniqueConstraint(name: 'customer_email_uniq', columns: ['email'])]
class Customer implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $email;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $passwordHash;

    #[ORM\Column(type: Types::JSON)]
    private array $roles;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $verified;

    #[ORM\Column(type: Types::STRING, length: 100, nullable: true)]
    private ?string $firstName = null;

    #[ORM\Column(type: Types::STRING, length: 100, nullable: true)]
    private ?string $lastName = null;

    #[ORM\Column(type: Types::STRING, length: 30, nullable: true)]
    private ?string $phone = null;

    #[ORM\Column(type: Types::STRING, length: 20, enumType: CustomerType::class, nullable: true)]
    private ?CustomerType $customerType = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    public function __construct(
        string $email,
        string $passwordHash,
        \DateTimeImmutable $createdAt,
    ) {
        $this->id = new Ulid();
        $this->email = strtolower($email);
        $this->passwordHash = $passwordHash;
        $this->roles = ['ROLE_USER'];
        $this->verified = false;
        $this->createdAt = $createdAt;
        $this->updatedAt = $createdAt;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function email(): string
    {
        return $this->email;
    }

    public function verified(): bool
    {
        return $this->verified;
    }

    public function markVerified(\DateTimeImmutable $at): void
    {
        $this->verified = true;
        $this->updatedAt = $at;
    }

    public function changePassword(string $newHash, \DateTimeImmutable $at): void
    {
        $this->passwordHash = $newHash;
        $this->updatedAt = $at;
    }

    public function updateProfile(
        ?string $firstName,
        ?string $lastName,
        ?string $phone,
        ?CustomerType $customerType,
        \DateTimeImmutable $at,
    ): void {
        $this->firstName    = $firstName !== null ? trim($firstName) : null;
        $this->lastName     = $lastName !== null ? trim($lastName) : null;
        $this->phone        = $phone !== null ? trim($phone) : null;
        $this->customerType = $customerType;
        $this->updatedAt    = $at;
    }

    public function firstName(): ?string
    {
        return $this->firstName;
    }

    public function lastName(): ?string
    {
        return $this->lastName;
    }

    public function phone(): ?string
    {
        return $this->phone;
    }

    public function customerType(): ?CustomerType
    {
        return $this->customerType;
    }

    public function fullName(): ?string
    {
        if (null === $this->firstName && null === $this->lastName) {
            return null;
        }

        return trim(($this->firstName ?? '') . ' ' . ($this->lastName ?? ''));
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function getPassword(): string
    {
        return $this->passwordHash;
    }

    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';

        return array_values(array_unique($roles));
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    public function grantRole(string $role, \DateTimeImmutable $at): void
    {
        if (!in_array($role, $this->roles, true)) {
            $this->roles[] = $role;
            $this->updatedAt = $at;
        }
    }

    public function revokeRole(string $role, \DateTimeImmutable $at): void
    {
        $this->roles = array_values(array_filter($this->roles, fn (string $r) => $r !== $role));
        $this->updatedAt = $at;
    }

    public function eraseCredentials(): void
    {
    }
}
