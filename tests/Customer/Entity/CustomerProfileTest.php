<?php

declare(strict_types=1);

namespace App\Tests\Customer\Entity;

use App\Customer\Entity\Customer;
use App\Customer\Enum\CustomerType;
use PHPUnit\Framework\TestCase;

final class CustomerProfileTest extends TestCase
{
    private function makeCustomer(): Customer
    {
        return new Customer('a@b.fr', 'hashed', new \DateTimeImmutable('2026-01-01'));
    }

    public function testProfileFieldsAreNullByDefault(): void
    {
        $customer = $this->makeCustomer();

        self::assertNull($customer->firstName());
        self::assertNull($customer->lastName());
        self::assertNull($customer->phone());
        self::assertNull($customer->customerType());
        self::assertNull($customer->fullName());
    }

    public function testUpdateProfileSetsAllFields(): void
    {
        $customer = $this->makeCustomer();
        $at = new \DateTimeImmutable('2026-02-01');

        $customer->updateProfile('Marie', 'Dupont', '0612345678', CustomerType::INDIVIDUAL, $at);

        self::assertSame('Marie', $customer->firstName());
        self::assertSame('Dupont', $customer->lastName());
        self::assertSame('0612345678', $customer->phone());
        self::assertSame(CustomerType::INDIVIDUAL, $customer->customerType());
        self::assertSame('Marie Dupont', $customer->fullName());
        self::assertEquals($at, $customer->updatedAt());
    }

    public function testUpdateProfileTrimsWhitespace(): void
    {
        $customer = $this->makeCustomer();

        $customer->updateProfile('  Jean  ', '  Martin  ', null, null, new \DateTimeImmutable());

        self::assertSame('Jean', $customer->firstName());
        self::assertSame('Martin', $customer->lastName());
        self::assertNull($customer->phone());
    }

    public function testFullNameWithOnlyFirstName(): void
    {
        $customer = $this->makeCustomer();
        $customer->updateProfile('Jean', null, null, null, new \DateTimeImmutable());

        self::assertSame('Jean', $customer->fullName());
    }

    public function testFullNameWithOnlyLastName(): void
    {
        $customer = $this->makeCustomer();
        $customer->updateProfile(null, 'Martin', null, null, new \DateTimeImmutable());

        self::assertSame('Martin', $customer->fullName());
    }

    public function testUpdateProfileCanClearFields(): void
    {
        $customer = $this->makeCustomer();
        $customer->updateProfile('Jean', 'Martin', '06', CustomerType::PROFESSIONAL, new \DateTimeImmutable('2026-01-15'));
        $customer->updateProfile(null, null, null, null, new \DateTimeImmutable('2026-02-01'));

        self::assertNull($customer->firstName());
        self::assertNull($customer->lastName());
        self::assertNull($customer->fullName());
    }
}
