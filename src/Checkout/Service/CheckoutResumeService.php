<?php

declare(strict_types=1);

namespace App\Checkout\Service;

use App\Cart\Repository\CartRepository;
use App\Cart\Service\CartRecalculator;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Repository\CheckoutSessionRepository;
use App\Pricing\Calculator\PricingContext;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;

final class CheckoutResumeService
{
    public function __construct(
        private readonly CheckoutSessionRepository $sessions,
        private readonly CheckoutTokenGenerator $tokens,
        private readonly CartRepository $carts,
        private readonly CartRecalculator $cartRecalculator,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
    }

    /**
     * Finds a session by clear token regardless of its state (including terminal).
     * Used by the confirmation page, which must remain accessible after completion.
     */
    public function findByToken(string $clearToken): ?CheckoutSession
    {
        $hash = $this->tokens->hash($clearToken);

        return $this->sessions->findByTokenHash($hash);
    }

    /**
     * Resumes a session given a clear token. Returns null if the token is unknown,
     * the session is terminal, or the session has expired.
     *
     * When $currentPricingVersion differs from the stored snapshot, the session is
     * marked stale and the caller should prompt the customer to re-confirm pricing
     * (PRD §10.4). If a cart + pricing context are available, prices are re-evaluated.
     */
    public function resume(
        string $clearToken,
        ?string $currentPricingVersion = null,
        ?PricingContext $context = null,
    ): ?CheckoutSession {
        $hash = $this->tokens->hash($clearToken);
        $session = $this->sessions->findByTokenHash($hash);

        if (null === $session) {
            return null;
        }
        if ($session->state()->isTerminal()) {
            return null;
        }

        $now = $this->clock->now();
        if ($session->isExpired($now)) {
            return null;
        }

        $stored = $session->pricingVersion();
        if (null !== $currentPricingVersion && null !== $stored && $stored !== $currentPricingVersion) {
            $session->markPricingStale($now);

            if (null !== $context) {
                $cart = $this->carts->findByCheckoutSession($session->id());
                if (null !== $cart) {
                    $this->cartRecalculator->recalculate($cart, $context, $now);
                }
            }
        }

        $this->em->flush();

        return $session;
    }
}
