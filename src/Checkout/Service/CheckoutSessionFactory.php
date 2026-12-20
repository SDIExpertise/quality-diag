<?php

declare(strict_types=1);

namespace App\Checkout\Service;

use App\Cart\Entity\Cart;
use App\Checkout\Entity\CheckoutSession;
use App\Customer\Entity\Customer;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Currency;
use Doctrine\ORM\EntityManagerInterface;

final class CheckoutSessionFactory
{
    public function __construct(
        private readonly CheckoutTokenGenerator $tokens,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
        private readonly int $ttlHours = 168,
    ) {
        if ($ttlHours < 1) {
            throw new \InvalidArgumentException('TTL must be at least 1 hour.');
        }
    }

    /**
     * Starts a new checkout session together with its empty cart.
     *
     * @return array{session: CheckoutSession, cart: Cart, token: string}
     */
    public function start(?Customer $customer = null, ?string $pricingVersion = null): array
    {
        $now = $this->clock->now();
        $expiresAt = $now->modify(sprintf('+%d hours', $this->ttlHours));

        $token = $this->tokens->generate();

        $session = new CheckoutSession(
            tokenHash: $token['hash'],
            createdAt: $now,
            expiresAt: $expiresAt,
            customer: $customer,
            pricingVersion: $pricingVersion,
        );

        $cart = new Cart($now, $session, Currency::eur());

        $this->em->persist($session);
        $this->em->persist($cart);
        $this->em->flush();

        return [
            'session' => $session,
            'cart' => $cart,
            'token' => $token['clear'],
        ];
    }
}
