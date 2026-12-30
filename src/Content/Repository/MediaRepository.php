<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\Media;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Media> */
class MediaRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Media::class);
    }

    /**
     * @return array{items: list<Media>, total: int}
     */
    public function search(
        ?string $search = null,
        ?string $format = null,
        int $page = 1,
        int $perPage = 48,
    ): array {
        $qb = $this->createQueryBuilder('m')->orderBy('m.createdAt', 'DESC');

        if ($search !== null && $search !== '') {
            $qb->andWhere('m.originalName LIKE :q OR m.filename LIKE :q OR m.altText LIKE :q OR m.caption LIKE :q')
                ->setParameter('q', '%'.$search.'%');
        }

        if ($format !== null && $format !== '') {
            $qb->andWhere('m.extension = :ext')->setParameter('ext', strtolower($format));
        }

        $countQb = clone $qb;
        $countQb->select('COUNT(m.id)')->resetDQLPart('orderBy');
        $total = (int) $countQb->getQuery()->getSingleScalarResult();

        $qb->setFirstResult(max(0, ($page - 1) * $perPage))->setMaxResults($perPage);

        /** @var list<Media> $items */
        $items = $qb->getQuery()->getResult();

        return ['items' => $items, 'total' => $total];
    }

    /**
     * Compte les articles publiés qui référencent l'URL du média (dans cover_image, og_image,
     * body HTML ou body_blocks JSON). Utilisé pour bloquer la suppression de médias en usage.
     */
    public function countReferencesInPublishedArticles(string $url): int
    {
        $sql = <<<SQL
            SELECT COUNT(*) FROM article
            WHERE status = 'published'
              AND (
                   cover_image = :url
                OR og_image = :url
                OR body LIKE :pattern
                OR body_blocks::text LIKE :pattern
              )
        SQL;

        $stmt = $this->getEntityManager()->getConnection()->prepare($sql);
        $stmt->bindValue('url', $url);
        $stmt->bindValue('pattern', '%'.$url.'%');

        return (int) $stmt->executeQuery()->fetchOne();
    }
}
