<?php

declare(strict_types=1);

namespace App\Content\Repository;

use App\Content\Entity\TeamMember;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<TeamMember>
 */
class TeamMemberRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, TeamMember::class);
    }

    /** @return list<TeamMember> */
    public function findActiveForHome(): array
    {
        /** @var list<TeamMember> */
        return $this->createQueryBuilder('m')
            ->andWhere('m.active = true')
            ->andWhere('m.showOnHome = true')
            ->orderBy('m.position', 'ASC')
            ->addOrderBy('m.fullName', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /** @return list<TeamMember> */
    public function findAllActive(): array
    {
        /** @var list<TeamMember> */
        return $this->createQueryBuilder('m')
            ->andWhere('m.active = true')
            ->orderBy('m.position', 'ASC')
            ->addOrderBy('m.fullName', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /** @return list<TeamMember> */
    public function findCertifiedTechnicians(): array
    {
        /** @var list<TeamMember> */
        return $this->createQueryBuilder('m')
            ->andWhere('m.active = true')
            ->andWhere('m.isCertified = true')
            ->orderBy('m.position', 'ASC')
            ->addOrderBy('m.fullName', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function findOneBySlug(string $slug): ?TeamMember
    {
        return $this->findOneBy(['slug' => $slug, 'active' => true]);
    }
}
