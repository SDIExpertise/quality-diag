<?php

declare(strict_types=1);

namespace App\Checkout\Repository;

use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Customer\Entity\Customer;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<CheckoutSession>
 */
class CheckoutSessionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, CheckoutSession::class);
    }

    public function findByTokenHash(string $tokenHash): ?CheckoutSession
    {
        /** @var CheckoutSession|null $session */
        $session = $this->createQueryBuilder('s')
            ->andWhere('s.tokenHash = :hash')
            ->setParameter('hash', $tokenHash)
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();

        return $session;
    }

    /**
     * @return CheckoutSession[]
     */
    public function findActiveByCustomer(Customer $customer): array
    {
        /** @var CheckoutSession[] $sessions */
        $sessions = $this->createQueryBuilder('s')
            ->andWhere('s.customer = :customer')
            ->andWhere('s.state NOT IN (:terminal)')
            ->setParameter('customer', $customer)
            ->setParameter('terminal', [
                CheckoutState::COMPLETED->value,
                CheckoutState::ABANDONED->value,
                CheckoutState::EXPIRED->value,
            ])
            ->orderBy('s.updatedAt', 'DESC')
            ->getQuery()
            ->getResult();

        return $sessions;
    }

    /**
     * @return CheckoutSession[]
     */
    public function findExpired(\DateTimeImmutable $now, int $limit = 100): array
    {
        /** @var CheckoutSession[] $sessions */
        $sessions = $this->createQueryBuilder('s')
            ->andWhere('s.state NOT IN (:terminal)')
            ->andWhere('s.expiresAt <= :now')
            ->setParameter('terminal', [
                CheckoutState::COMPLETED->value,
                CheckoutState::ABANDONED->value,
                CheckoutState::EXPIRED->value,
            ])
            ->setParameter('now', $now)
            ->orderBy('s.expiresAt', 'ASC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();

        return $sessions;
    }
}
