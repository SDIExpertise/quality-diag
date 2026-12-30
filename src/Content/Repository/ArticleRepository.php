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
            ->andWhere('a.status = :status')
            ->setParameter('status', Article::STATUS_PUBLISHED)
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    public function findPublishedBySlug(string $slug): ?Article
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.slug = :slug')
            ->andWhere('a.status = :status')
            ->setParameter('slug', $slug)
            ->setParameter('status', Article::STATUS_PUBLISHED)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /** @return list<Article> */
    public function findPublishedByAuthor(TeamMember $author, int $limit = 12): array
    {
        /** @var list<Article> */
        return $this->createQueryBuilder('a')
            ->andWhere('a.status = :status')
            ->andWhere('a.author = :author')
            ->setParameter('status', Article::STATUS_PUBLISHED)
            ->setParameter('author', $author->id(), 'ulid')
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    /** @return list<Article> */
    public function findByStatus(string $status, ?int $limit = null): array
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.status = :status')
            ->setParameter('status', $status)
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    /**
     * Recherche back-office : filtres status/catégorie/auteur, recherche titre + contenu,
     * tri par publication, pagination.
     *
     * @return array{items: list<Article>, total: int}
     */
    public function searchAdmin(
        ?string $status = null,
        ?string $search = null,
        ?string $categoryId = null,
        ?string $authorId = null,
        string $sort = 'publishedAt',
        string $direction = 'DESC',
        int $page = 1,
        int $perPage = 25,
    ): array {
        $qb = $this->createQueryBuilder('a')
            ->leftJoin('a.author', 'au')->addSelect('au')
            ->leftJoin('a.category', 'c')->addSelect('c');

        if ($status !== null && $status !== '') {
            $qb->andWhere('a.status = :status')->setParameter('status', $status);
        }

        if ($search !== null && $search !== '') {
            // Search dans title/slug/body — body_blocks JSON non couvert (à ajouter via colonne search_text ou fonction DQL)
            $qb->andWhere('a.title LIKE :q OR a.slug LIKE :q OR a.body LIKE :q')
                ->setParameter('q', '%'.$search.'%');
        }

        if ($categoryId !== null && $categoryId !== '') {
            $qb->andWhere('c.id = :categoryId')->setParameter('categoryId', $categoryId, 'ulid');
        }

        if ($authorId !== null && $authorId !== '') {
            $qb->andWhere('au.id = :authorId')->setParameter('authorId', $authorId, 'ulid');
        }

        $allowedSort = ['publishedAt', 'title', 'status'];
        $sortField = in_array($sort, $allowedSort, true) ? $sort : 'publishedAt';
        $dir = strtoupper($direction) === 'ASC' ? 'ASC' : 'DESC';
        $qb->orderBy('a.'.$sortField, $dir);

        $countQb = clone $qb;
        $countQb->select('COUNT(DISTINCT a.id)')->resetDQLPart('orderBy');
        $total = (int) $countQb->getQuery()->getSingleScalarResult();

        $qb->setFirstResult(max(0, ($page - 1) * $perPage))
            ->setMaxResults($perPage);

        /** @var list<Article> $items */
        $items = $qb->getQuery()->getResult();

        return ['items' => $items, 'total' => $total];
    }

    /** @return list<Article> */
    public function findPublishedByCategory(string $categorySlug, ?int $limit = null): array
    {
        return $this->createQueryBuilder('a')
            ->join('a.category', 'c')
            ->andWhere('a.status = :status')
            ->andWhere('c.slug = :slug')
            ->setParameter('status', Article::STATUS_PUBLISHED)
            ->setParameter('slug', $categorySlug)
            ->orderBy('a.publishedAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
