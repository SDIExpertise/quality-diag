<?php

declare(strict_types=1);

namespace App\Package\Entity;

use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Project\Enum\ProjectType;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: DiagnosticPackageRepository::class)]
#[ORM\Table(name: 'diagnostic_package')]
#[ORM\Index(name: 'diagnostic_package_eligibility_idx', columns: ['project_type', 'active', 'priority'])]
class DiagnosticPackage
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $name;

    #[ORM\Column(type: Types::TEXT)]
    private string $description;

    #[ORM\Column(type: Types::STRING, enumType: ProjectType::class, length: 32)]
    private ProjectType $projectType;

    #[ORM\Column(type: Types::STRING, enumType: PackagePricingMode::class, length: 32)]
    private PackagePricingMode $pricingMode;

    #[ORM\Column(type: Types::STRING, length: 32, nullable: true)]
    private ?string $fixedPriceAmount;

    #[ORM\Column(type: Types::STRING, length: 3, nullable: true)]
    private ?string $fixedPriceCurrency;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $discountRules;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $conditions;

    #[ORM\Column(type: Types::INTEGER)]
    private int $priority;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $validFrom;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $validTo;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    /** @var Collection<int, DiagnosticPackageItem> */
    #[ORM\OneToMany(targetEntity: DiagnosticPackageItem::class, mappedBy: 'package', fetch: 'LAZY')]
    private Collection $items;

    /**
     * @param array<string, mixed> $discountRules
     * @param array<string, mixed> $conditions
     */
    public function __construct(
        string $name,
        string $description,
        ProjectType $projectType,
        PackagePricingMode $pricingMode,
        int $priority,
        \DateTimeImmutable $createdAt,
        ?string $fixedPriceAmount = null,
        ?string $fixedPriceCurrency = null,
        array $discountRules = [],
        array $conditions = [],
        ?\DateTimeImmutable $validFrom = null,
        ?\DateTimeImmutable $validTo = null,
    ) {
        if ('' === trim($name)) {
            throw new \InvalidArgumentException('DiagnosticPackage name must not be empty.');
        }
        if ($priority < 0) {
            throw new \InvalidArgumentException('DiagnosticPackage priority must be non-negative.');
        }
        if (null !== $validTo && null !== $validFrom && $validTo <= $validFrom) {
            throw new \InvalidArgumentException('validTo must be strictly after validFrom.');
        }

        if (PackagePricingMode::FIXED === $pricingMode) {
            if (null === $fixedPriceAmount || null === $fixedPriceCurrency) {
                throw new \InvalidArgumentException('FIXED pricing mode requires fixedPriceAmount and fixedPriceCurrency.');
            }
            if (!preg_match('/^\d+(\.\d+)?$/', $fixedPriceAmount)) {
                throw new \InvalidArgumentException(sprintf('Invalid fixedPriceAmount "%s".', $fixedPriceAmount));
            }
        }

        $this->id = new Ulid();
        $this->name = $name;
        $this->description = $description;
        $this->projectType = $projectType;
        $this->pricingMode = $pricingMode;
        $this->priority = $priority;
        $this->fixedPriceAmount = $fixedPriceAmount;
        $this->fixedPriceCurrency = $fixedPriceCurrency;
        $this->discountRules = $discountRules;
        $this->conditions = $conditions;
        $this->validFrom = $validFrom;
        $this->validTo = $validTo;
        $this->active = true;
        $this->createdAt = $createdAt;
        $this->updatedAt = $createdAt;
        $this->items = new ArrayCollection();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function name(): string
    {
        return $this->name;
    }

    public function description(): string
    {
        return $this->description;
    }

    public function projectType(): ProjectType
    {
        return $this->projectType;
    }

    public function pricingMode(): PackagePricingMode
    {
        return $this->pricingMode;
    }

    public function fixedPriceAmount(): ?string
    {
        return $this->fixedPriceAmount;
    }

    public function fixedPriceCurrency(): ?string
    {
        return $this->fixedPriceCurrency;
    }

    /** @return array<string, mixed> */
    public function discountRules(): array
    {
        return $this->discountRules;
    }

    /** @return array<string, mixed> */
    public function conditions(): array
    {
        return $this->conditions;
    }

    public function priority(): int
    {
        return $this->priority;
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function validFrom(): ?\DateTimeImmutable
    {
        return $this->validFrom;
    }

    public function validTo(): ?\DateTimeImmutable
    {
        return $this->validTo;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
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

    /** @return Collection<int, DiagnosticPackageItem> */
    public function items(): Collection
    {
        return $this->items;
    }

    public function isEffectiveAt(\DateTimeImmutable $at): bool
    {
        if (!$this->active) {
            return false;
        }
        if (null !== $this->validFrom && $at < $this->validFrom) {
            return false;
        }
        if (null !== $this->validTo && $at >= $this->validTo) {
            return false;
        }
        return true;
    }
}
