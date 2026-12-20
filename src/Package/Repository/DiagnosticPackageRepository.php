<?php

declare(strict_types=1);

namespace App\Package\Repository;

use App\Package\Entity\DiagnosticPackage;
use App\Project\Enum\ProjectType;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<DiagnosticPackage>
 */
class DiagnosticPackageRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, DiagnosticPackage::class);
    }

    /**
     * @return list<DiagnosticPackage>
     */
    public function findActiveAll(\DateTimeImmutable $at): array
    {
        /** @var list<DiagnosticPackage> $packages */
        $packages = $this->createQueryBuilder('p')
            ->andWhere('p.active = true')
            ->andWhere('p.validFrom IS NULL OR p.validFrom <= :at')
            ->andWhere('p.validTo IS NULL OR p.validTo > :at')
            ->setParameter('at', $at)
            ->orderBy('p.priority', 'ASC')
            ->getQuery()
            ->getResult();

        return $packages;
    }

    /**
     * @return list<DiagnosticPackage>
     */
    public function findEligible(ProjectType $projectType, \DateTimeImmutable $at): array
    {
        /** @var list<DiagnosticPackage> $packages */
        $packages = $this->createQueryBuilder('p')
            ->andWhere('p.projectType = :type')
            ->andWhere('p.active = true')
            ->andWhere('p.validFrom IS NULL OR p.validFrom <= :at')
            ->andWhere('p.validTo IS NULL OR p.validTo > :at')
            ->setParameter('type', $projectType->value)
            ->setParameter('at', $at)
            ->orderBy('p.priority', 'ASC')
            ->getQuery()
            ->getResult();

        return $packages;
    }
}
