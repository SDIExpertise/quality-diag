<?php

declare(strict_types=1);

namespace App\Appointment\Repository;

use App\Appointment\Entity\AppointmentRequest;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<AppointmentRequest>
 */
class AppointmentRequestRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, AppointmentRequest::class);
    }

    public function findById(Ulid $id): ?AppointmentRequest
    {
        return $this->find($id);
    }

    public function findByOrderId(Ulid $orderId): ?AppointmentRequest
    {
        return $this->findOneBy(['orderId' => $orderId]);
    }

    /** @return AppointmentRequest[] */
    public function findByCustomerId(Ulid $customerId): array
    {
        return $this->findBy(['customerId' => $customerId], ['createdAt' => 'DESC']);
    }

    public function save(AppointmentRequest $request, bool $flush = false): void
    {
        $this->getEntityManager()->persist($request);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
