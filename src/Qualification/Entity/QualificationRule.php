<?php

declare(strict_types=1);

namespace App\Qualification\Entity;

use App\Qualification\Enum\RecommendationLevel;
use App\Qualification\Repository\QualificationRuleRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Règle de qualification : détermine si un diagnostic est applicable
 * à un projet + bien donné (PRD §6, architecture 7.1).
 *
 * conditions JSON (DSL) — tous champs optionnels (null = pas de contrainte) :
 * {
 *   "project_types": ["sale","rental"],   // ProjectType values
 *   "property_types": ["apartment"],       // PropertyType values
 *   "construction_year_before": 1949,      // exclusif : année < valeur
 *   "construction_year_from": null,        // inclusif  : année >= valeur
 *   "surface_min": null,                   // m2 >= valeur
 *   "surface_max": null,                   // m2 <= valeur
 *   "department_codes": ["75","92"]        // 2 premiers chiffres du code postal
 * }
 *
 * result JSON :
 * {
 *   "recommendation": "applicable",        // RecommendationLevel value
 *   "note": "Optionnel"
 * }
 */
#[ORM\Entity(repositoryClass: QualificationRuleRepository::class)]
#[ORM\Table(name: 'qualification_rule')]
#[ORM\Index(name: 'qualif_rule_diagnostic_active_idx', columns: ['diagnostic_reference', 'active'])]
#[ORM\Index(name: 'qualif_rule_effective_idx', columns: ['effective_from', 'effective_to'])]
class QualificationRule
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $version;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $name;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $description;

    #[ORM\Column(type: Types::STRING, length: 64)]
    private string $diagnosticReference;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $conditions;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $result;

    #[ORM\Column(type: Types::INTEGER)]
    private int $priority;

    #[ORM\Column(type: Types::DATE_IMMUTABLE)]
    private \DateTimeImmutable $effectiveFrom;

    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $effectiveTo;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active;

    #[ORM\Column(type: Types::STRING, length: 128, nullable: true)]
    private ?string $sourceReference;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    /**
     * @param array<string, mixed> $conditions
     * @param array<string, mixed> $result
     */
    public function __construct(
        string $version,
        string $name,
        string $diagnosticReference,
        array $conditions,
        array $result,
        int $priority,
        \DateTimeImmutable $effectiveFrom,
        ?\DateTimeImmutable $effectiveTo,
        ?string $description = null,
        ?string $sourceReference = null,
        bool $active = true,
    ) {
        $this->id                 = new Ulid();
        $this->version            = $version;
        $this->name               = $name;
        $this->diagnosticReference = $diagnosticReference;
        $this->conditions         = $conditions;
        $this->result             = $result;
        $this->priority           = $priority;
        $this->effectiveFrom      = $effectiveFrom;
        $this->effectiveTo        = $effectiveTo;
        $this->description        = $description;
        $this->sourceReference    = $sourceReference;
        $this->active             = $active;
        $this->createdAt          = new \DateTimeImmutable();
        $this->updatedAt          = new \DateTimeImmutable();
    }

    public function id(): Ulid { return $this->id; }
    public function version(): string { return $this->version; }
    public function name(): string { return $this->name; }
    public function description(): ?string { return $this->description; }
    public function diagnosticReference(): string { return $this->diagnosticReference; }

    /** @return array<string, mixed> */
    public function conditions(): array { return $this->conditions; }

    /** @return array<string, mixed> */
    public function result(): array { return $this->result; }

    public function priority(): int { return $this->priority; }
    public function effectiveFrom(): \DateTimeImmutable { return $this->effectiveFrom; }
    public function effectiveTo(): ?\DateTimeImmutable { return $this->effectiveTo; }
    public function isActive(): bool { return $this->active; }
    public function sourceReference(): ?string { return $this->sourceReference; }
    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }
    public function updatedAt(): \DateTimeImmutable { return $this->updatedAt; }

    public function recommendationLevel(): RecommendationLevel
    {
        $value = $this->result['recommendation'] ?? RecommendationLevel::APPLICABLE->value;
        return RecommendationLevel::from((string) $value);
    }

    public function resultNote(): ?string
    {
        return isset($this->result['note']) ? (string) $this->result['note'] : null;
    }

    public function isEffectiveAt(\DateTimeImmutable $at): bool
    {
        if ($this->effectiveFrom > $at) {
            return false;
        }
        return $this->effectiveTo === null || $this->effectiveTo >= $at;
    }

    public function setName(string $name): void { $this->name = $name; $this->updatedAt = new \DateTimeImmutable(); }
    public function setVersion(string $version): void { $this->version = $version; $this->updatedAt = new \DateTimeImmutable(); }
    public function setDiagnosticReference(string $ref): void { $this->diagnosticReference = $ref; $this->updatedAt = new \DateTimeImmutable(); }
    public function setPriority(int $priority): void { $this->priority = $priority; $this->updatedAt = new \DateTimeImmutable(); }
    public function setActive(bool $active): void { $this->active = $active; $this->updatedAt = new \DateTimeImmutable(); }
    public function setEffectiveFrom(\DateTimeImmutable $date): void { $this->effectiveFrom = $date; $this->updatedAt = new \DateTimeImmutable(); }
    public function setEffectiveTo(?\DateTimeImmutable $date): void { $this->effectiveTo = $date; $this->updatedAt = new \DateTimeImmutable(); }

    /** @param array<string, mixed> $conditions */
    public function setConditions(array $conditions): void { $this->conditions = $conditions; $this->updatedAt = new \DateTimeImmutable(); }

    /** @param array<string, mixed> $result */
    public function setResult(array $result): void { $this->result = $result; $this->updatedAt = new \DateTimeImmutable(); }

    public function activate(\DateTimeImmutable $now): void
    {
        $this->active    = true;
        $this->updatedAt = $now;
    }

    public function deactivate(\DateTimeImmutable $now): void
    {
        $this->active    = false;
        $this->updatedAt = $now;
    }

    /** @param array<string, mixed> $conditions */
    public function updateConditions(array $conditions, \DateTimeImmutable $now): void
    {
        $this->conditions = $conditions;
        $this->updatedAt  = $now;
    }

    /** @param array<string, mixed> $result */
    public function updateResult(array $result, \DateTimeImmutable $now): void
    {
        $this->result    = $result;
        $this->updatedAt = $now;
    }
}
