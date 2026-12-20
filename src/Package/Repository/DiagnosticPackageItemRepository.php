<?php

declare(strict_types=1);

namespace App\Package\Repository;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Entity\DiagnosticPackageItem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<DiagnosticPackageItem>
 */
class DiagnosticPackageItemRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, DiagnosticPackageItem::class);
    }

    /**
     * @return list<DiagnosticPackageItem>
     */
    public function findByPackage(DiagnosticPackage $package): array
    {
        /** @var list<DiagnosticPackageItem> $items */
        $items = $this->createQueryBuilder('i')
            ->andWhere('i.package = :package')
            ->setParameter('package', $package->id(), 'ulid')
            ->getQuery()
            ->getResult();

        return $items;
    }
}
