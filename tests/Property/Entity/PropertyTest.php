<?php

declare(strict_types=1);

namespace App\Tests\Property\Entity;

use App\Property\Entity\Property;
use App\Property\Enum\PropertyType;
use App\Shared\Address\Address;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class PropertyTest extends TestCase
{
    private function makeAddress(): Address
    {
        return new Address('12 rue de la Paix', '75001', 'Paris', 'France');
    }

    public function testDefaultsOnConstruction(): void
    {
        $p = new Property(null, $this->makeAddress(), PropertyType::APARTMENT);

        self::assertInstanceOf(Ulid::class, $p->id());
        self::assertNull($p->customer());
        self::assertSame(PropertyType::APARTMENT, $p->type());
        self::assertNull($p->surface());
        self::assertNull($p->constructionYear());
        self::assertNull($p->floor());
        self::assertNull($p->roomCount());
        self::assertNull($p->levelCount());
        self::assertSame([], $p->characteristics());
        self::assertInstanceOf(\DateTimeImmutable::class, $p->createdAt());
    }

    public function testConstructionWithFullDetails(): void
    {
        $p = new Property(
            customer: null,
            address: $this->makeAddress(),
            type: PropertyType::HOUSE,
            surface: 120,
            constructionYear: 1980,
            floor: null,
            roomCount: 5,
            levelCount: 2,
            characteristics: ['hasCellar' => true, 'hasGarage' => false],
        );

        self::assertSame(120, $p->surface());
        self::assertSame(1980, $p->constructionYear());
        self::assertSame(5, $p->roomCount());
        self::assertSame(2, $p->levelCount());
        self::assertTrue($p->characteristics()['hasCellar']);
    }

    public function testUpdateAddress(): void
    {
        $p = new Property(null, $this->makeAddress(), PropertyType::APARTMENT);
        $newAddress = new Address('5 avenue Mozart', '75016', 'Paris', 'France', '2e étage');
        $p->updateAddress($newAddress);

        self::assertSame('5 avenue Mozart', $p->address()->street);
        self::assertSame('2e étage', $p->address()->complement);
    }

    public function testUpdateDetails(): void
    {
        $p = new Property(null, $this->makeAddress(), PropertyType::APARTMENT);
        $p->updateDetails(85, 2005, 3, 4, null, ['occupation' => 'occupé']);

        self::assertSame(85, $p->surface());
        self::assertSame(2005, $p->constructionYear());
        self::assertSame(3, $p->floor());
        self::assertSame(4, $p->roomCount());
        self::assertNull($p->levelCount());
        self::assertSame('occupé', $p->characteristics()['occupation']);
    }

    public function testEachPropertyHasUniqueId(): void
    {
        $a = new Property(null, $this->makeAddress(), PropertyType::APARTMENT);
        $b = new Property(null, $this->makeAddress(), PropertyType::APARTMENT);

        self::assertFalse($a->id()->equals($b->id()));
    }
}
