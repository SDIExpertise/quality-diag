<?php

declare(strict_types=1);

namespace App\Payment\Entity;

use App\Payment\Enum\PaymentWebhookStatus;
use App\Payment\Repository\PaymentWebhookRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Payment webhook audit (PRD §15.17).
 */
#[ORM\Entity(repositoryClass: PaymentWebhookRepository::class)]
#[ORM\Table(name: 'payment_webhook')]
#[ORM\UniqueConstraint(name: 'payment_webhook_event_uniq', columns: ['provider', 'event_id'])]
#[ORM\Index(name: 'payment_webhook_status_idx', columns: ['status'])]
class PaymentWebhook
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $provider;

    #[ORM\Column(type: Types::STRING, length: 191)]
    private string $eventId;

    #[ORM\Column(type: Types::TEXT)]
    private string $payloadReference;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $receivedAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $processedAt;

    #[ORM\Column(type: Types::STRING, enumType: PaymentWebhookStatus::class, length: 32)]
    private PaymentWebhookStatus $status;

    public function __construct(
        string $provider,
        string $eventId,
        string $payloadReference,
        \DateTimeImmutable $receivedAt,
        PaymentWebhookStatus $status = PaymentWebhookStatus::RECEIVED,
    ) {
        if ('' === trim($provider) || '' === trim($eventId)) {
            throw new \InvalidArgumentException('Provider and eventId must not be empty.');
        }

        $this->id = new Ulid();
        $this->provider = $provider;
        $this->eventId = $eventId;
        $this->payloadReference = $payloadReference;
        $this->receivedAt = $receivedAt;
        $this->status = $status;
        $this->processedAt = null;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function provider(): string
    {
        return $this->provider;
    }

    public function eventId(): string
    {
        return $this->eventId;
    }

    public function status(): PaymentWebhookStatus
    {
        return $this->status;
    }

    public function processedAt(): ?\DateTimeImmutable
    {
        return $this->processedAt;
    }

    public function markProcessed(\DateTimeImmutable $at, PaymentWebhookStatus $status = PaymentWebhookStatus::PROCESSED): void
    {
        $this->processedAt = $at;
        $this->status = $status;
    }
}
