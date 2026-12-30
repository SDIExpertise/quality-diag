<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\Article;
use App\Content\Entity\ArticleRevision;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<ArticleRevision> */
class ArticleRevisionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ArticleRevision::class);
    }

    /** @return list<ArticleRevision> */
    public function findByArticle(Article $article, int $limit = 20): array
    {
        return $this->createQueryBuilder('r')
            ->andWhere('r.article = :article')
            ->setParameter('article', $article->id(), 'ulid')
            ->orderBy('r.createdAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
