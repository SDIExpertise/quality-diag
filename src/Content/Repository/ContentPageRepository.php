<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\ContentPage;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<ContentPage> */
class ContentPageRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ContentPage::class);
    }

    public function findOneBySlug(string $slug): ?ContentPage
    {
        return $this->findOneBy(['slug' => $slug]);
    }

    /** @return list<ContentPage> */
    public function findGuides(): array
    {
        return $this->createQueryBuilder('p')
            ->andWhere('p.slug NOT IN (:system)')
            ->setParameter('system', ['mentions-legales', 'qui-sommes-nous'])
            ->orderBy('p.title', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
