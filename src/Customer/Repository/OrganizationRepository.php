<?php

declare(strict_types=1);

namespace App\Customer\Repository;

use App\Customer\Entity\Organization;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Organization>
 */
class OrganizationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Organization::class);
    }

    public function findOneByRegistrationNumber(string $number): ?Organization
    {
        return $this->findOneBy(['registrationNumber' => trim($number)]);
    }
}
