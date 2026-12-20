<?php

declare(strict_types=1);

namespace App\Customer\Repository;

use App\Customer\Entity\AccountActivationToken;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<AccountActivationToken>
 */
class AccountActivationTokenRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, AccountActivationToken::class);
    }

    public function findOneByToken(string $token): ?AccountActivationToken
    {
        return $this->findOneBy(['token' => $token]);
    }
}
