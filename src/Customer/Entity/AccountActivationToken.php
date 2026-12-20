<?php

declare(strict_types=1);

namespace App\Customer\Entity;

use App\Customer\Repository\AccountActivationTokenRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: AccountActivationTokenRepository::class)]
#[ORM\Table(name: 'account_activation_token')]
#[ORM\UniqueConstraint(name: 'activation_token_uniq', columns: ['token'])]
class AccountActivationToken
{
    public const TTL_HOURS = 24;

    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: Customer::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Customer $customer;

    #[ORM\Column(type: Types::STRING, length: 64)]
    private string $token;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $expiresAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $usedAt;

    public function __construct(Customer $customer, \DateTimeImmutable $createdAt)
    {
        $this->id        = new Ulid();
        $this->customer  = $customer;
        $this->token     = bin2hex(random_bytes(32));
        $this->expiresAt = $createdAt->modify(sprintf('+%d hours', self::TTL_HOURS));
        $this->usedAt    = null;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function customer(): Customer
    {
        return $this->customer;
    }

    public function token(): string
    {
        return $this->token;
    }

    public function expiresAt(): \DateTimeImmutable
    {
        return $this->expiresAt;
    }

    public function usedAt(): ?\DateTimeImmutable
    {
        return $this->usedAt;
    }

    public function isExpired(ClockInterface $clock): bool
    {
        return $clock->now() > $this->expiresAt;
    }

    public function isUsed(): bool
    {
        return null !== $this->usedAt;
    }

    public function consume(ClockInterface $clock): void
    {
        if ($this->isUsed()) {
            throw new \LogicException('Token has already been used.');
        }
        if ($this->isExpired($clock)) {
            throw new \LogicException('Token has expired.');
        }

        $this->usedAt = $clock->now();
    }
}
