<?php

declare(strict_types=1);

namespace App\Pricing\Repository;

use App\Pricing\Entity\PromoCode;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<PromoCode> */
class PromoCodeRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoCode::class);
    }

    public function findOneByCode(string $code): ?PromoCode
    {
        $normalized = strtoupper(trim($code));
        if ('' === $normalized) {
            return null;
        }

        return $this->findOneBy(['code' => $normalized]);
    }
}
