<?php

declare(strict_types=1);

namespace App\Zone\Entity;

use App\Zone\Repository\TravelRuleRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: TravelRuleRepository::class)]
#[ORM\Table(name: 'travel_rule')]
class TravelRule
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: Types::INTEGER)]
    private ?int $id = null;

    public function __construct(
        /** Borne basse de la tranche (km) */
        #[ORM\Column(type: Types::FLOAT)]
        public float $minKm = 0.0,

        /** Borne haute de la tranche (km) ; null = illimité → Hors zone */
        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $maxKm = null,

        /** Supplément TTC en euros (0 = En zone, >0 = Supplément) */
        #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
        public string $supplementEur = '0.00',

        #[ORM\Column(type: Types::BOOLEAN)]
        public bool $allowOnlineBooking = true,

        /** Position d'affichage dans la grille */
        #[ORM\Column(type: Types::INTEGER)]
        public int $position = 0,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function label(): string
    {
        $max = $this->maxKm !== null ? "{$this->maxKm} km" : '∞';

        return "{$this->minKm} – {$max}";
    }
}
