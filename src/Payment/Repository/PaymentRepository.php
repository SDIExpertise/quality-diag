<?php

declare(strict_types=1);

namespace App\Payment\Repository;

use App\Payment\Entity\Payment;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<Payment>
 */
class PaymentRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Payment::class);
    }

    public function findById(Ulid $id): ?Payment
    {
        return $this->find($id);
    }

    public function findByIdempotencyKey(string $idempotencyKey): ?Payment
    {
        return $this->findOneBy(['idempotencyKey' => $idempotencyKey]);
    }

    public function findByProviderReference(string $provider, string $reference): ?Payment
    {
        return $this->findOneBy(['provider' => $provider, 'providerReference' => $reference]);
    }

    /** @return Payment[] */
    public function findByOrderId(Ulid $orderId): array
    {
        return $this->findBy(['orderId' => $orderId]);
    }

    public function save(Payment $payment, bool $flush = false): void
    {
        $this->getEntityManager()->persist($payment);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
