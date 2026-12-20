<?php

declare(strict_types=1);

namespace App\Qualification\Repository;

use App\Qualification\Entity\QualificationRule;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<QualificationRule>
 */
class QualificationRuleRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, QualificationRule::class);
    }

    public function save(QualificationRule $rule): void
    {
        $this->getEntityManager()->persist($rule);
    }

    public function findById(Ulid $id): ?QualificationRule
    {
        return $this->find($id->toRfc4122());
    }

    /**
     * Règles actives et effectives à la date $at.
     *
     * @return list<QualificationRule>
     */
    public function findActiveAt(\DateTimeImmutable $at): array
    {
        return $this->createQueryBuilder('r')
            ->where('r.active = :active')
            ->andWhere('r.effectiveFrom <= :at')
            ->andWhere('r.effectiveTo IS NULL OR r.effectiveTo >= :at')
            ->setParameter('active', true)
            ->setParameter('at', $at)
            ->orderBy('r.priority', 'ASC')
            ->addOrderBy('r.diagnosticReference', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Toutes les règles actives pour un diagnostic donné.
     *
     * @return list<QualificationRule>
     */
    public function findByDiagnosticReference(string $reference): array
    {
        return $this->createQueryBuilder('r')
            ->where('r.diagnosticReference = :ref')
            ->setParameter('ref', $reference)
            ->orderBy('r.effectiveFrom', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
