<?php

declare(strict_types=1);

namespace App\Project\Repository;

use App\Project\Entity\Project;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<Project>
 */
class ProjectRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Project::class);
    }

    public function findById(Ulid $id): ?Project
    {
        return $this->find($id);
    }

    /** @return Project[] */
    public function findByPropertyId(Ulid $propertyId): array
    {
        return $this->findBy(['propertyId' => $propertyId], ['createdAt' => 'DESC']);
    }

    public function save(Project $project, bool $flush = false): void
    {
        $this->getEntityManager()->persist($project);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
