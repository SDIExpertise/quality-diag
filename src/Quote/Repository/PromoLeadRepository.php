<?php

declare(strict_types=1);

namespace App\Quote\Repository;

use App\Quote\Entity\PromoLead;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PromoLead>
 */
class PromoLeadRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoLead::class);
    }

    public function save(PromoLead $lead): void
    {
        $this->getEntityManager()->persist($lead);
    }
}
