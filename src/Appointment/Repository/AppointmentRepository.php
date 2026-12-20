<?php

declare(strict_types=1);

namespace App\Appointment\Repository;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<Appointment>
 */
class AppointmentRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Appointment::class);
    }

    public function findById(Ulid $id): ?Appointment
    {
        return $this->find($id);
    }

    public function findByOrderId(Ulid $orderId): ?Appointment
    {
        return $this->findOneBy(['orderId' => $orderId]);
    }

    /** @return Appointment[] */
    public function findExpiredHolds(\DateTimeImmutable $now): array
    {
        return $this->createQueryBuilder('a')
            ->where('a.status = :held')
            ->andWhere('a.holdExpiresAt < :now')
            ->setParameter('held', AppointmentStatus::HELD->value)
            ->setParameter('now', $now)
            ->getQuery()
            ->getResult();
    }

    /** @return Appointment[] */
    public function findAvailableSlots(\DateTimeImmutable $from, \DateTimeImmutable $to): array
    {
        return $this->createQueryBuilder('a')
            ->where('a.status = :available')
            ->andWhere('a.startAt >= :from')
            ->andWhere('a.startAt <= :to')
            ->setParameter('available', AppointmentStatus::AVAILABLE->value)
            ->setParameter('from', $from)
            ->setParameter('to', $to)
            ->orderBy('a.startAt', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function save(Appointment $appointment, bool $flush = false): void
    {
        $this->getEntityManager()->persist($appointment);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
