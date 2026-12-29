<?php

declare(strict_types=1);

namespace App\Pricing\Entity;

use App\Pricing\Enum\CalculationType;
use App\Pricing\Repository\PricingRuleRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: PricingRuleRepository::class)]
#[ORM\Table(name: 'pricing_rule')]
#[ORM\Index(name: 'pricing_rule_diagnostic_idx', columns: ['diagnostic_id', 'active'])]
class PricingRule
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $version;

    #[ORM\Column(type: 'ulid')]
    private Ulid $diagnosticId;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $conditions;

    #[ORM\Column(type: Types::STRING, enumType: CalculationType::class, length: 32)]
    private CalculationType $calculationType;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $parameters;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $effectiveFrom;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $effectiveTo;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active;

    /**
     * @param array<string, mixed> $conditions
     * @param array<string, mixed> $parameters
     */
    public function __construct(
        string $version,
        Ulid $diagnosticId,
        CalculationType $calculationType,
        array $parameters,
        \DateTimeImmutable $effectiveFrom,
        ?\DateTimeImmutable $effectiveTo = null,
        array $conditions = [],
    ) {
        if ('' === trim($version)) {
            throw new \InvalidArgumentException('PricingRule version must not be empty.');
        }
        if (null !== $effectiveTo && $effectiveTo <= $effectiveFrom) {
            throw new \InvalidArgumentException('effectiveTo must be strictly after effectiveFrom.');
        }

        $this->id = new Ulid();
        $this->version = $version;
        $this->diagnosticId = $diagnosticId;
        $this->calculationType = $calculationType;
        $this->parameters = $parameters;
        $this->conditions = $conditions;
        $this->effectiveFrom = $effectiveFrom;
        $this->effectiveTo = $effectiveTo;
        $this->active = true;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function version(): string
    {
        return $this->version;
    }

    public function diagnosticId(): Ulid
    {
        return $this->diagnosticId;
    }

    public function calculationType(): CalculationType
    {
        return $this->calculationType;
    }

    /** @return array<string, mixed> */
    public function parameters(): array
    {
        return $this->parameters;
    }

    /** @return array<string, mixed> */
    public function conditions(): array
    {
        return $this->conditions;
    }

    public function effectiveFrom(): \DateTimeImmutable
    {
        return $this->effectiveFrom;
    }

    public function effectiveTo(): ?\DateTimeImmutable
    {
        return $this->effectiveTo;
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function deactivate(): void
    {
        $this->active = false;
    }

    // Virtual getters/setters for EasyAdmin form binding

    public function getDiagnosticIdString(): string
    {
        return (string) $this->diagnosticId;
    }

    public function setDiagnosticIdString(string $id): void
    {
        $this->diagnosticId = Ulid::fromString($id);
    }

    public function getParametersJson(): string
    {
        return json_encode($this->parameters, \JSON_PRETTY_PRINT | \JSON_UNESCAPED_UNICODE) ?: '{}';
    }

    public function setParametersJson(string $json): void
    {
        $this->parameters = json_decode($json, true) ?? [];
    }

    public function getConditionsJson(): string
    {
        return json_encode($this->conditions, \JSON_PRETTY_PRINT | \JSON_UNESCAPED_UNICODE) ?: '[]';
    }

    public function setConditionsJson(string $json): void
    {
        $decoded = json_decode($json, true);
        $this->conditions = is_array($decoded) ? $decoded : [];
    }

    public function setVersion(string $version): void
    {
        $this->version = $version;
    }

    public function setCalculationType(CalculationType $type): void
    {
        $this->calculationType = $type;
    }

    public function setEffectiveFrom(\DateTimeImmutable $date): void
    {
        $this->effectiveFrom = $date;
    }

    public function setEffectiveTo(?\DateTimeImmutable $date): void
    {
        $this->effectiveTo = $date;
    }

    public function setActive(bool $active): void
    {
        $this->active = $active;
    }

    public function startingPriceHt(): ?string
    {
        return match ($this->calculationType) {
            CalculationType::FLAT => $this->parameters['amount'] ?? null,
            CalculationType::PER_SURFACE_BRACKET => isset($this->parameters['brackets'][0]['amount'])
                ? (string) $this->parameters['brackets'][0]['amount']
                : null,
            CalculationType::PER_LOT => $this->parameters['base'] ?? null,
        };
    }

    public function isEffectiveAt(\DateTimeImmutable $at): bool
    {
        if (!$this->active) {
            return false;
        }
        if ($at < $this->effectiveFrom) {
            return false;
        }
        if (null !== $this->effectiveTo && $at >= $this->effectiveTo) {
            return false;
        }
        return true;
    }
}
