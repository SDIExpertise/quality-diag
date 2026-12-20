<?php

declare(strict_types=1);

namespace App\Property\Repository;

use App\Customer\Entity\Customer;
use App\Property\Entity\Property;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<Property>
 */
class PropertyRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Property::class);
    }

    public function findById(Ulid $id): ?Property
    {
        return $this->find($id);
    }

    /** @return Property[] */
    public function findByCustomer(Customer $customer): array
    {
        return $this->findBy(['customer' => $customer], ['createdAt' => 'DESC']);
    }

    public function save(Property $property, bool $flush = false): void
    {
        $this->getEntityManager()->persist($property);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
