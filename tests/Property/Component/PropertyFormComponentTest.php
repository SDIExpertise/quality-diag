<?php

declare(strict_types=1);

namespace App\Tests\Property\Component;

use App\Property\Component\PropertyFormComponent;
use App\Property\Service\NullGeocoder;
use PHPUnit\Framework\TestCase;

final class PropertyFormComponentTest extends TestCase
{
    public function testMountPrefillsFromPostValues(): void
    {
        $c = new PropertyFormComponent(new NullGeocoder());
        $c->mount(['street' => '1 rue X', 'postal_code' => '75001', 'city' => 'Paris', 'surface' => 42, 'has_cellar' => '1']);

        self::assertSame('1 rue X', $c->street);
        self::assertSame('42', $c->surface);
        self::assertTrue($c->hasCellar);
        self::assertSame('France', $c->country);
        self::assertTrue($c->addressPicked);
        self::assertSame([], $c->getSuggestions());
    }

    public function testPickAddressFillsFieldsAndHidesSuggestions(): void
    {
        $c = new PropertyFormComponent(new NullGeocoder());
        $c->pickAddress('12 Rue de la Paix', '75002', 'Paris');

        self::assertSame('75002', $c->postalCode);
        self::assertTrue($c->addressPicked);

        $c->onQueryUpdated();
        self::assertFalse($c->addressPicked);
    }

    public function testConstructionYearMapsToRegulatoryPeriod(): void
    {
        $c = new PropertyFormComponent(new NullGeocoder());
        $c->mount(['street' => 'Rue Duguay', 'postal_code' => '95100', 'city' => 'Argenteuil', 'construction_year' => 1948]);

        self::assertSame('before_1948', $c->getSelectedConstructionPeriod());
        self::assertCount(4, $c->getConstructionPeriods());
    }
}
