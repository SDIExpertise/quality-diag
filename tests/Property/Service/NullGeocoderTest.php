<?php

declare(strict_types=1);

namespace App\Tests\Property\Service;

use App\Property\Service\NullGeocoder;
use PHPUnit\Framework\TestCase;

final class NullGeocoderTest extends TestCase
{
    public function testSuggestReturnsEmptyArray(): void
    {
        $geocoder = new NullGeocoder();
        self::assertSame([], $geocoder->suggest('12 rue de la Paix Paris'));
    }

    public function testReverseReturnsNull(): void
    {
        $geocoder = new NullGeocoder();
        self::assertNull($geocoder->reverse(48.8698, 2.3078));
    }
}
