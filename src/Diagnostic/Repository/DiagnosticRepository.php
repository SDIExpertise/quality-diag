<?php

declare(strict_types=1);

namespace App\Diagnostic\Repository;

use App\Diagnostic\Entity\Diagnostic;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Diagnostic>
 */
class DiagnosticRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Diagnostic::class);
    }

    public function findOneByReference(string $reference): ?Diagnostic
    {
        return $this->findOneBy(['reference' => strtoupper(trim($reference))]);
    }

    /** @return list<Diagnostic> */
    public function findActiveCatalog(): array
    {
        return $this->createQueryBuilder('d')
            ->andWhere('d.active = true')
            ->orderBy('d.name', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
