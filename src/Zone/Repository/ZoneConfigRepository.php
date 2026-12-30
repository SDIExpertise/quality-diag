<?php

declare(strict_types=1);

namespace App\Zone\Repository;

use App\Zone\Entity\ZoneConfig;
use App\Zone\Enum\AssignmentCriterion;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<ZoneConfig> */
class ZoneConfigRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ZoneConfig::class);
    }

    public function getConfig(): ZoneConfig
    {
        return $this->find(1) ?? new ZoneConfig(AssignmentCriterion::PlusProchemKm);
    }
}
