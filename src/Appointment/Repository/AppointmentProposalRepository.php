<?php

declare(strict_types=1);

namespace App\Appointment\Repository;

use App\Appointment\Entity\AppointmentProposal;
use App\Appointment\Enum\AppointmentProposalStatus;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<AppointmentProposal>
 */
class AppointmentProposalRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, AppointmentProposal::class);
    }

    public function findById(Ulid $id): ?AppointmentProposal
    {
        return $this->find($id);
    }

    /** @return AppointmentProposal[] */
    public function findByRequestId(Ulid $requestId): array
    {
        return $this->findBy(['appointmentRequestId' => $requestId], ['createdAt' => 'DESC']);
    }

    public function findActiveProposalForRequest(Ulid $requestId): ?AppointmentProposal
    {
        return $this->createQueryBuilder('p')
            ->where('p.appointmentRequestId = :requestId')
            ->andWhere('p.status = :sent')
            ->setParameter('requestId', $requestId)
            ->setParameter('sent', AppointmentProposalStatus::SENT->value)
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function save(AppointmentProposal $proposal, bool $flush = false): void
    {
        $this->getEntityManager()->persist($proposal);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
