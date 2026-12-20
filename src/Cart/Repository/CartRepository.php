<?php

declare(strict_types=1);

namespace App\Cart\Repository;

use App\Cart\Entity\Cart;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Ulid;

/**
 * @extends ServiceEntityRepository<Cart>
 */
class CartRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Cart::class);
    }

    public function findByCheckoutSession(Ulid $checkoutSessionId): ?Cart
    {
        /** @var Cart|null $cart */
        $cart = $this->createQueryBuilder('c')
            ->andWhere('IDENTITY(c.checkoutSession) = :sid')
            ->setParameter('sid', $checkoutSessionId, 'ulid')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();

        return $cart;
    }
}
