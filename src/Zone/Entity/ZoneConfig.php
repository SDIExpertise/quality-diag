<?php

declare(strict_types=1);

namespace App\Zone\Entity;

use App\Zone\Enum\AssignmentCriterion;
use App\Zone\Repository\ZoneConfigRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Ligne unique de configuration globale du module Zone (id = 1). */
#[ORM\Entity(repositoryClass: ZoneConfigRepository::class)]
#[ORM\Table(name: 'zone_config')]
class ZoneConfig
{
    #[ORM\Id]
    #[ORM\Column(type: Types::INTEGER)]
    private int $id = 1;

    public function __construct(
        #[ORM\Column(type: Types::STRING, length: 30, enumType: AssignmentCriterion::class)]
        public AssignmentCriterion $assignmentCriterion = AssignmentCriterion::PlusProchemKm,
    ) {
    }

    public function getId(): int
    {
        return $this->id;
    }
}
