<?php

declare(strict_types=1);

namespace App\Diagnostic\Entity;

use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: DiagnosticRepository::class)]
#[ORM\Table(name: 'diagnostic')]
#[ORM\UniqueConstraint(name: 'diagnostic_reference_uniq', columns: ['reference'])]
class Diagnostic
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 64)]
    private string $reference;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $name;

    #[ORM\Column(type: Types::TEXT)]
    private string $description;

    #[ORM\Column(type: Types::STRING, enumType: DiagnosticCategory::class, length: 32)]
    private DiagnosticCategory $category;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active;

    #[ORM\Column(type: Types::INTEGER)]
    private int $durationMinutes;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $eligibilityMetadata;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    /**
     * @param array<string, mixed> $eligibilityMetadata
     */
    public function __construct(
        string $reference,
        string $name,
        string $description,
        DiagnosticCategory $category,
        int $durationMinutes,
        array $eligibilityMetadata,
        \DateTimeImmutable $createdAt,
    ) {
        if ('' === trim($reference)) {
            throw new \InvalidArgumentException('Diagnostic reference must not be empty.');
        }
        if ('' === trim($name)) {
            throw new \InvalidArgumentException('Diagnostic name must not be empty.');
        }
        if ($durationMinutes <= 0) {
            throw new \InvalidArgumentException('Diagnostic duration must be strictly positive.');
        }

        $this->id = new Ulid();
        $this->reference = strtoupper(trim($reference));
        $this->name = $name;
        $this->description = $description;
        $this->category = $category;
        $this->durationMinutes = $durationMinutes;
        $this->eligibilityMetadata = $eligibilityMetadata;
        $this->active = true;
        $this->createdAt = $createdAt;
        $this->updatedAt = $createdAt;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function reference(): string
    {
        return $this->reference;
    }

    public function name(): string
    {
        return $this->name;
    }

    public function description(): string
    {
        return $this->description;
    }

    public function category(): DiagnosticCategory
    {
        return $this->category;
    }

    public function durationMinutes(): int
    {
        return $this->durationMinutes;
    }

    /** @return array<string, mixed> */
    public function eligibilityMetadata(): array
    {
        return $this->eligibilityMetadata;
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function activate(\DateTimeImmutable $at): void
    {
        $this->active = true;
        $this->updatedAt = $at;
    }

    public function deactivate(\DateTimeImmutable $at): void
    {
        $this->active = false;
        $this->updatedAt = $at;
    }

    /**
     * @param array<string, mixed> $metadata
     */
    public function updateEligibility(array $metadata, \DateTimeImmutable $at): void
    {
        $this->eligibilityMetadata = $metadata;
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
