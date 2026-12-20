<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;

final class NullGeocoder implements GeocoderInterface
{
    public function suggest(string $query): array
    {
        return [];
    }

    public function reverse(float $lat, float $lng): ?Address
    {
        return null;
    }
}
