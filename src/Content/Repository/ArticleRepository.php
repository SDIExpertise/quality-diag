<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\Article;
use App\Content\Entity\TeamMember;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Article> */
class ArticleRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Article::class);
    }

    /** @return list<Article> */
    public function findPublished(?int $limit = null): array
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.published = true')
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    public function findPublishedBySlug(string $slug): ?Article
    {
        return $this->findOneBy(['slug' => $slug, 'published' => true]);
    }

    /** @return list<Article> */
    public function findPublishedByAuthor(TeamMember $author, int $limit = 12): array
    {
        /** @var list<Article> */
        return $this->createQueryBuilder('a')
            ->andWhere('a.published = true')
            ->andWhere('a.author = :author')
            ->setParameter('author', $author->id(), 'ulid')
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
