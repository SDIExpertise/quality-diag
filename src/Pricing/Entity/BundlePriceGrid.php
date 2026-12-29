<?php

declare(strict_types=1);

namespace App\Pricing\Entity;

use App\Pricing\Repository\BundlePriceGridRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: BundlePriceGridRepository::class)]
#[ORM\Table(name: 'bundle_price_grid')]
class BundlePriceGrid
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private int $id;

    /** Internal key matching BundlePriceCalculator::GRID keys. */
    #[ORM\Column(length: 32, unique: true)]
    private string $gridKey;

    #[ORM\Column(length: 64)]
    private string $label;

    /**
     * Prix TTC (entiers, €) pour 1 à 7 diagnostics packables.
     * Index 0 = 1 diag, index 6 = 7 diags.
     *
     * @var int[]
     */
    #[ORM\Column(type: Types::JSON)]
    private array $prices;

    #[ORM\Column]
    private bool $active = true;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    /** @param int[] $prices */
    public function __construct(string $gridKey, string $label, array $prices)
    {
        $this->gridKey   = $gridKey;
        $this->label     = $label;
        $this->prices    = $prices;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function id(): int
    {
        return $this->id;
    }

    public function gridKey(): string
    {
        return $this->gridKey;
    }

    public function label(): string
    {
        return $this->label;
    }

    /** @return int[] */
    public function prices(): array
    {
        return $this->prices;
    }

    public function priceForCount(int $count): ?int
    {
        if ($count <= 0) {
            return 0;
        }
        $idx = min($count, 7) - 1;

        return $this->prices[$idx] ?? null;
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    /** @param int[] $prices */
    public function update(string $label, array $prices): void
    {
        $this->label     = $label;
        $this->prices    = $prices;
        $this->updatedAt = new \DateTimeImmutable();
    }
}
