<?php

declare(strict_types=1);

namespace App\Customer\Service;

use App\Customer\Entity\AccountActivationToken;
use App\Customer\Entity\Customer;
use App\Customer\Repository\AccountActivationTokenRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;

final class AccountActivationService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly AccountActivationTokenRepository $tokenRepository,
        private readonly ClockInterface $clock,
    ) {
    }

    public function generateFor(Customer $customer): AccountActivationToken
    {
        $token = new AccountActivationToken($customer, $this->clock->now());
        $this->em->persist($token);

        return $token;
    }

    /**
     * Validates and consumes a raw token string.
     *
     * @throws \RuntimeException if the token is unknown, expired, or already used.
     */
    public function consume(string $rawToken): Customer
    {
        $token = $this->tokenRepository->findOneByToken($rawToken);

        if (null === $token) {
            throw new \RuntimeException('Invalid activation token.');
        }

        if ($token->isUsed()) {
            throw new \RuntimeException('This activation link has already been used.');
        }

        if ($token->isExpired($this->clock)) {
            throw new \RuntimeException('This activation link has expired. Please request a new one.');
        }

        $token->consume($this->clock);
        $token->customer()->markVerified($this->clock->now());

        return $token->customer();
    }
}
