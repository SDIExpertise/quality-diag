<?php

declare(strict_types=1);

namespace App\Package\Entity;

use App\Package\Repository\DiagnosticPackageItemRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: DiagnosticPackageItemRepository::class)]
#[ORM\Table(name: 'diagnostic_package_item')]
#[ORM\Index(name: 'diagnostic_package_item_package_idx', columns: ['package_id'])]
class DiagnosticPackageItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: DiagnosticPackage::class, inversedBy: 'items')]
    #[ORM\JoinColumn(name: 'package_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private DiagnosticPackage $package;

    #[ORM\Column(type: 'ulid')]
    private Ulid $diagnosticId;

    #[ORM\Column(type: Types::INTEGER)]
    private int $quantity;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $optional;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $conditions;

    /**
     * @param array<string, mixed> $conditions
     */
    public function __construct(
        DiagnosticPackage $package,
        Ulid $diagnosticId,
        int $quantity = 1,
        bool $optional = false,
        array $conditions = [],
    ) {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('DiagnosticPackageItem quantity must be at least 1.');
        }

        $this->id = new Ulid();
        $this->package = $package;
        $this->diagnosticId = $diagnosticId;
        $this->quantity = $quantity;
        $this->optional = $optional;
        $this->conditions = $conditions;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function package(): DiagnosticPackage
    {
        return $this->package;
    }

    public function diagnosticId(): Ulid
    {
        return $this->diagnosticId;
    }

    public function quantity(): int
    {
        return $this->quantity;
    }

    public function isOptional(): bool
    {
        return $this->optional;
    }

    /** @return array<string, mixed> */
    public function conditions(): array
    {
        return $this->conditions;
    }
}
