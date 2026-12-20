<?php

declare(strict_types=1);

namespace App\Tests\Customer\Entity;

use App\Customer\Entity\Customer;
use PHPUnit\Framework\TestCase;

final class CustomerTest extends TestCase
{
    public function testEmailIsNormalizedToLowercase(): void
    {
        $customer = new Customer('Jane.DOE@Example.COM', 'hashed', new \DateTimeImmutable('2026-01-01'));

        self::assertSame('jane.doe@example.com', $customer->email());
        self::assertSame('jane.doe@example.com', $customer->getUserIdentifier());
    }

    public function testDefaultsAreApplied(): void
    {
        $customer = new Customer('a@b.fr', 'hashed', new \DateTimeImmutable('2026-01-01'));

        self::assertSame(['ROLE_USER'], $customer->getRoles());
        self::assertFalse($customer->verified());
        self::assertSame('hashed', $customer->getPassword());
    }

    public function testMarkVerifiedUpdatesStateAndTimestamp(): void
    {
        $created = new \DateTimeImmutable('2026-01-01');
        $verifiedAt = new \DateTimeImmutable('2026-02-01');
        $customer = new Customer('a@b.fr', 'hashed', $created);

        $customer->markVerified($verifiedAt);

        self::assertTrue($customer->verified());
        self::assertEquals($verifiedAt, $customer->updatedAt());
    }

    public function testChangePasswordRotatesHash(): void
    {
        $customer = new Customer('a@b.fr', 'old', new \DateTimeImmutable('2026-01-01'));
        $rotatedAt = new \DateTimeImmutable('2026-02-01');

        $customer->changePassword('new', $rotatedAt);

        self::assertSame('new', $customer->getPassword());
        self::assertEquals($rotatedAt, $customer->updatedAt());
    }

    public function testRolesAlwaysIncludeRoleUser(): void
    {
        $customer = new Customer('a@b.fr', 'hashed', new \DateTimeImmutable('2026-01-01'));

        self::assertContains('ROLE_USER', $customer->getRoles());
    }
}
