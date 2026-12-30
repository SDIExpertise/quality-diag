<?php

declare(strict_types=1);

namespace App\Zone\Repository;

use App\Zone\Entity\TravelRule;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<TravelRule> */
class TravelRuleRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, TravelRule::class);
    }

    /** @return list<TravelRule> */
    public function findAllOrdered(): array
    {
        return $this->createQueryBuilder('r')
            ->orderBy('r.position', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
