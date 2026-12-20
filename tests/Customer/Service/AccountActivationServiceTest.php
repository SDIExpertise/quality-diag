<?php

declare(strict_types=1);

namespace App\Tests\Customer\Service;

use App\Customer\Entity\AccountActivationToken;
use App\Customer\Entity\Customer;
use App\Customer\Repository\AccountActivationTokenRepository;
use App\Customer\Service\AccountActivationService;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;

final class AccountActivationServiceTest extends TestCase
{
    private function makeStubClock(string $now = '2026-01-01 12:00:00'): ClockInterface
    {
        $clock = $this->createStub(ClockInterface::class);
        $clock->method('now')->willReturn(new \DateTimeImmutable($now));

        return $clock;
    }

    private function makeCustomer(): Customer
    {
        return new Customer('a@b.fr', 'hashed', new \DateTimeImmutable('2026-01-01'));
    }

    public function testGenerateForPersistsAndReturnsToken(): void
    {
        $em       = $this->createMock(EntityManagerInterface::class);
        $repo     = $this->createStub(AccountActivationTokenRepository::class);
        $service  = new AccountActivationService($em, $repo, $this->makeStubClock());
        $customer = $this->makeCustomer();

        $em->expects(self::once())->method('persist')->with(self::isInstanceOf(AccountActivationToken::class));

        $token = $service->generateFor($customer);

        self::assertSame($customer, $token->customer());
        self::assertSame(64, strlen($token->token()));
        self::assertFalse($token->isUsed());
    }

    public function testConsumeMarksCustomerVerifiedAndConsumesToken(): void
    {
        $customer = $this->makeCustomer();
        $token    = new AccountActivationToken($customer, new \DateTimeImmutable('2026-01-01 00:00:00'));
        $repo     = $this->createStub(AccountActivationTokenRepository::class);
        $repo->method('findOneByToken')->willReturn($token);
        $em      = $this->createStub(EntityManagerInterface::class);
        $service = new AccountActivationService($em, $repo, $this->makeStubClock());

        $result = $service->consume($token->token());

        self::assertTrue($result->verified());
        self::assertTrue($token->isUsed());
    }

    public function testConsumeThrowsOnUnknownToken(): void
    {
        $repo = $this->createStub(AccountActivationTokenRepository::class);
        $repo->method('findOneByToken')->willReturn(null);
        $em      = $this->createStub(EntityManagerInterface::class);
        $service = new AccountActivationService($em, $repo, $this->makeStubClock());

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessageMatches('/Invalid/');

        $service->consume('nonexistent');
    }

    public function testConsumeThrowsOnAlreadyUsedToken(): void
    {
        $clock    = $this->makeStubClock();
        $customer = $this->makeCustomer();
        $token    = new AccountActivationToken($customer, new \DateTimeImmutable('2026-01-01 00:00:00'));
        $token->consume($clock);
        $repo = $this->createStub(AccountActivationTokenRepository::class);
        $repo->method('findOneByToken')->willReturn($token);
        $em      = $this->createStub(EntityManagerInterface::class);
        $service = new AccountActivationService($em, $repo, $clock);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessageMatches('/already been used/');

        $service->consume($token->token());
    }

    public function testConsumeThrowsOnExpiredToken(): void
    {
        $customer = $this->makeCustomer();
        $token    = new AccountActivationToken($customer, new \DateTimeImmutable('2024-01-01 00:00:00'));
        $repo     = $this->createStub(AccountActivationTokenRepository::class);
        $repo->method('findOneByToken')->willReturn($token);
        $em      = $this->createStub(EntityManagerInterface::class);
        $service = new AccountActivationService($em, $repo, $this->makeStubClock());

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessageMatches('/expired/');

        $service->consume($token->token());
    }
}
