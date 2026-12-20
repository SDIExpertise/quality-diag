<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\Commune;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Commune> */
class CommuneRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Commune::class);
    }

    /** @return list<Commune> */
    public function findAllOrdered(): array
    {
        return $this->createQueryBuilder('c')->orderBy('c.name', 'ASC')->getQuery()->getResult();
    }

    public function findOneBySlug(string $slug): ?Commune
    {
        return $this->findOneBy(['slug' => $slug]);
    }
}
