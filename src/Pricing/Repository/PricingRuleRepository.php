<?php

declare(strict_types=1);

namespace App\Pricing\Repository;

use App\Pricing\Entity\PricingRule;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<PricingRule>
 */
class PricingRuleRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PricingRule::class);
    }

    public function findApplicable(Ulid $diagnosticId, \DateTimeImmutable $at): ?PricingRule
    {
        return $this->createQueryBuilder('r')
            ->andWhere('r.diagnosticId = :diag')
            ->andWhere('r.active = true')
            ->andWhere('r.effectiveFrom <= :at')
            ->andWhere('r.effectiveTo IS NULL OR r.effectiveTo > :at')
            ->setParameter('diag', $diagnosticId, 'ulid')
            ->setParameter('at', $at)
            ->orderBy('r.effectiveFrom', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }
}
