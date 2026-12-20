<?php

declare(strict_types=1);

namespace App\Project\Entity;

use App\Project\Enum\ProjectStatus;
use App\Project\Enum\ProjectType;
use App\Project\Repository\ProjectRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ProjectRepository::class)]
#[ORM\Table(name: 'project')]
#[ORM\Index(name: 'project_type_idx', columns: ['type'])]
#[ORM\Index(name: 'project_status_idx', columns: ['status'])]
class Project
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, enumType: ProjectType::class, length: 32)]
    private ProjectType $type;

    /** Raw ULID reference to Property — full ORM relation wired in CheckoutWizard (11.1). */
    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $propertyId;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $additionalInformation;

    #[ORM\Column(type: Types::STRING, enumType: ProjectStatus::class, length: 16)]
    private ProjectStatus $status;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        ProjectType $type,
        ?Ulid $propertyId = null,
        ?string $additionalInformation = null,
    ) {
        $this->id = new Ulid();
        $this->type = $type;
        $this->propertyId = $propertyId;
        $this->additionalInformation = $additionalInformation;
        $this->status = ProjectStatus::DRAFT;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function type(): ProjectType
    {
        return $this->type;
    }

    public function propertyId(): ?Ulid
    {
        return $this->propertyId;
    }

    public function additionalInformation(): ?string
    {
        return $this->additionalInformation;
    }

    public function status(): ProjectStatus
    {
        return $this->status;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updateType(ProjectType $type): void
    {
        $this->type = $type;
    }

    public function attachProperty(Ulid $propertyId): void
    {
        $this->propertyId = $propertyId;
    }

    public function updateAdditionalInformation(?string $additionalInformation): void
    {
        $this->additionalInformation = $additionalInformation !== null ? trim($additionalInformation) ?: null : null;
    }

    public function activate(): void
    {
        $this->status = ProjectStatus::ACTIVE;
    }

    public function archive(): void
    {
        $this->status = ProjectStatus::ARCHIVED;
    }
}
