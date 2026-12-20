<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\Review;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Review> */
class ReviewRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Review::class);
    }

    /** @return list<Review> */
    public function findActive(int $limit = 3): array
    {
        return $this->createQueryBuilder('r')
            ->andWhere('r.active = true')
            ->orderBy('r.reviewedOn', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
