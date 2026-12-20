<?php

declare(strict_types=1);

namespace App\Shared\Audit\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity]
#[ORM\Table(name: 'audit_log')]
#[ORM\Index(columns: ['subject_type', 'subject_id'], name: 'audit_log_subject_idx')]
#[ORM\Index(columns: ['occurred_at'], name: 'audit_log_occurred_at_idx')]
class AuditLog
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $occurredAt;

    #[ORM\Column(type: Types::STRING, length: 128, nullable: true)]
    private ?string $actor;

    #[ORM\Column(type: Types::STRING, length: 128)]
    private string $action;

    #[ORM\Column(type: Types::STRING, length: 128)]
    private string $subjectType;

    #[ORM\Column(type: Types::STRING, length: 128)]
    private string $subjectId;

    #[ORM\Column(type: Types::JSON)]
    private array $payload;

    public function __construct(
        \DateTimeImmutable $occurredAt,
        ?string $actor,
        string $action,
        string $subjectType,
        string $subjectId,
        array $payload,
    ) {
        $this->id = new Ulid();
        $this->occurredAt = $occurredAt;
        $this->actor = $actor;
        $this->action = $action;
        $this->subjectType = $subjectType;
        $this->subjectId = $subjectId;
        $this->payload = $payload;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function occurredAt(): \DateTimeImmutable
    {
        return $this->occurredAt;
    }

    public function actor(): ?string
    {
        return $this->actor;
    }

    public function action(): string
    {
        return $this->action;
    }

    public function subjectType(): string
    {
        return $this->subjectType;
    }

    public function subjectId(): string
    {
        return $this->subjectId;
    }

    public function payload(): array
    {
        return $this->payload;
    }
}
