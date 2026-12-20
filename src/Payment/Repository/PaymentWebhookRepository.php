<?php

declare(strict_types=1);

namespace App\Payment\Repository;

use App\Payment\Entity\PaymentWebhook;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PaymentWebhook>
 */
class PaymentWebhookRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PaymentWebhook::class);
    }

    public function findByEvent(string $provider, string $eventId): ?PaymentWebhook
    {
        return $this->findOneBy(['provider' => $provider, 'eventId' => $eventId]);
    }

    public function save(PaymentWebhook $webhook, bool $flush = false): void
    {
        $this->getEntityManager()->persist($webhook);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
