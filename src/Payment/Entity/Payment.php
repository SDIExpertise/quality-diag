<?php

declare(strict_types=1);

namespace App\Payment\Entity;

use App\Payment\Enum\PaymentStatus;
use App\Payment\Repository\PaymentRepository;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Payment aggregate (PRD §15.16).
 */
#[ORM\Entity(repositoryClass: PaymentRepository::class)]
#[ORM\Table(name: 'payment')]
#[ORM\UniqueConstraint(name: 'payment_idempotency_uniq', columns: ['idempotency_key'])]
#[ORM\Index(name: 'payment_order_idx', columns: ['order_id'])]
#[ORM\Index(name: 'payment_provider_ref_idx', columns: ['provider', 'provider_reference'])]
#[ORM\Index(name: 'payment_status_idx', columns: ['status'])]
class Payment
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: 'ulid')]
    private Ulid $orderId;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $provider;

    #[ORM\Column(type: Types::STRING, length: 128, nullable: true)]
    private ?string $providerReference;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $amount;

    #[ORM\Column(type: Types::STRING, length: 3)]
    private string $currency;

    #[ORM\Column(type: Types::STRING, enumType: PaymentStatus::class, length: 32)]
    private PaymentStatus $status;

    #[ORM\Column(type: Types::STRING, length: 128)]
    private string $idempotencyKey;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $paidAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $refundedAt;

    public function __construct(
        Ulid $orderId,
        string $provider,
        Money $amount,
        string $idempotencyKey,
        \DateTimeImmutable $createdAt,
        PaymentStatus $status = PaymentStatus::PENDING,
        ?string $providerReference = null,
    ) {
        if ('' === trim($provider)) {
            throw new \InvalidArgumentException('Payment provider must not be empty.');
        }
        if ('' === trim($idempotencyKey)) {
            throw new \InvalidArgumentException('Payment idempotency key must not be empty.');
        }

        $this->id = new Ulid();
        $this->orderId = $orderId;
        $this->provider = $provider;
        $this->amount = $amount->amount;
        $this->currency = $amount->currency->code;
        $this->status = $status;
        $this->idempotencyKey = $idempotencyKey;
        $this->createdAt = $createdAt;
        $this->providerReference = $providerReference;
        $this->paidAt = null;
        $this->refundedAt = null;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function orderId(): Ulid
    {
        return $this->orderId;
    }

    public function provider(): string
    {
        return $this->provider;
    }

    public function providerReference(): ?string
    {
        return $this->providerReference;
    }

    public function amount(): Money
    {
        return new Money($this->amount, new Currency($this->currency));
    }

    public function status(): PaymentStatus
    {
        return $this->status;
    }

    public function idempotencyKey(): string
    {
        return $this->idempotencyKey;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function paidAt(): ?\DateTimeImmutable
    {
        return $this->paidAt;
    }

    public function refundedAt(): ?\DateTimeImmutable
    {
        return $this->refundedAt;
    }

    public function attachProviderReference(string $reference): void
    {
        $this->providerReference = $reference;
    }

    public function markStatus(PaymentStatus $status, \DateTimeImmutable $at): void
    {
        $this->status = $status;
        if (PaymentStatus::PAID === $status && null === $this->paidAt) {
            $this->paidAt = $at;
        }
        if (in_array($status, [PaymentStatus::REFUNDED, PaymentStatus::PARTIALLY_REFUNDED], true)) {
            $this->refundedAt = $at;
        }
    }
}
