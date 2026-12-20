<?php

declare(strict_types=1);

namespace App\Cart\Repository;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<CartItem>
 */
class CartItemRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, CartItem::class);
    }

    /**
     * @return list<CartItem>
     */
    public function findByCart(Cart $cart): array
    {
        /** @var list<CartItem> $items */
        $items = $this->createQueryBuilder('i')
            ->andWhere('i.cart = :cart')
            ->setParameter('cart', $cart)
            ->getQuery()
            ->getResult();

        return $items;
    }
}
