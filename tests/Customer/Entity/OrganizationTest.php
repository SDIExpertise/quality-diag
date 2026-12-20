<?php

declare(strict_types=1);

namespace App\Tests\Customer\Entity;

use App\Customer\Entity\Organization;
use App\Customer\Enum\OrganizationStatus;
use App\Shared\Address\Address;
use PHPUnit\Framework\TestCase;

final class OrganizationTest extends TestCase
{
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->now = new \DateTimeImmutable('2026-01-01');
    }

    public function testDefaultsAreApplied(): void
    {
        $org = new Organization('SDI Expertise', $this->now);

        self::assertSame('SDI Expertise', $org->legalName());
        self::assertSame(OrganizationStatus::ACTIVE, $org->status());
        self::assertNull($org->registrationNumber());
        self::assertNull($org->billingAddress());
        self::assertNull($org->billingEmail());
        self::assertNull($org->phone());
        self::assertEquals($this->now, $org->createdAt());
        self::assertEquals($this->now, $org->updatedAt());
    }

    public function testEmptyLegalNameThrows(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        new Organization('   ', $this->now);
    }

    public function testRegistrationNumber(): void
    {
        $org = new Organization('ACME', $this->now, '123456789');

        self::assertSame('123456789', $org->registrationNumber());
    }

    public function testUpdateBillingAddress(): void
    {
        $org = new Organization('ACME', $this->now);
        $at  = new \DateTimeImmutable('2026-02-01');
        $addr = new Address('12 rue de la Paix', '75001', 'Paris', 'FR');

        $org->updateBillingAddress($addr, $at);

        $result = $org->billingAddress();
        self::assertNotNull($result);
        self::assertSame('12 rue de la Paix', $result->street);
        self::assertSame('75001', $result->postalCode);
        self::assertEquals($at, $org->updatedAt());
    }

    public function testUpdateBillingAddressCanClear(): void
    {
        $org = new Organization('ACME', $this->now);
        $org->updateBillingAddress(new Address('12 rue', '75001', 'Paris', 'FR'), new \DateTimeImmutable('2026-01-15'));
        $org->updateBillingAddress(null, new \DateTimeImmutable('2026-02-01'));

        self::assertNull($org->billingAddress());
    }

    public function testUpdateContact(): void
    {
        $org = new Organization('ACME', $this->now);
        $at  = new \DateTimeImmutable('2026-02-01');

        $org->updateContact('billing@acme.fr', '0140000000', $at);

        self::assertSame('billing@acme.fr', $org->billingEmail());
        self::assertSame('0140000000', $org->phone());
    }

    public function testStatusTransitions(): void
    {
        $org = new Organization('ACME', $this->now);

        $org->suspend(new \DateTimeImmutable('2026-02-01'));
        self::assertSame(OrganizationStatus::SUSPENDED, $org->status());

        $org->reactivate(new \DateTimeImmutable('2026-03-01'));
        self::assertSame(OrganizationStatus::ACTIVE, $org->status());

        $org->deactivate(new \DateTimeImmutable('2026-04-01'));
        self::assertSame(OrganizationStatus::INACTIVE, $org->status());
    }
}
