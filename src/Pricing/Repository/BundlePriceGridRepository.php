<?php

declare(strict_types=1);

namespace App\Pricing\Repository;

use App\Pricing\Entity\BundlePriceGrid;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<BundlePriceGrid>
 */
class BundlePriceGridRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, BundlePriceGrid::class);
    }

    public function findByKey(string $gridKey): ?BundlePriceGrid
    {
        return $this->findOneBy(['gridKey' => $gridKey, 'active' => true]);
    }

    /** @return BundlePriceGrid[] indexed by gridKey */
    public function findAllIndexed(): array
    {
        $rows = $this->findBy(['active' => true], ['gridKey' => 'ASC']);
        $indexed = [];
        foreach ($rows as $row) {
            $indexed[$row->gridKey()] = $row;
        }

        return $indexed;
    }
}
