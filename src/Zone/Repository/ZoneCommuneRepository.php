<?php

declare(strict_types=1);

namespace App\Zone\Repository;

use App\Zone\Entity\ZoneCommune;
use App\Zone\Enum\ZoneStatus;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<ZoneCommune> */
class ZoneCommuneRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ZoneCommune::class);
    }

    public function findByPostalCode(string $postalCode): ?ZoneCommune
    {
        return $this->createQueryBuilder('z')
            ->where('z.codePostal = :cp')
            ->setParameter('cp', $postalCode)
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function existsByPostalCode(string $postalCode): bool
    {
        return null !== $this->createQueryBuilder('z')
            ->select('1')
            ->where('z.codePostal = :cp')
            ->setParameter('cp', trim($postalCode))
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /** @return list<ZoneCommune> */
    public function findAllForMap(): array
    {
        return $this->createQueryBuilder('z')
            ->orderBy('z.commune', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /** @return list<ZoneCommune> */
    public function findByStatus(ZoneStatus $status): array
    {
        return $this->createQueryBuilder('z')
            ->where('z.zoneStatus = :status')
            ->setParameter('status', $status->value)
            ->getQuery()
            ->getResult();
    }
}
