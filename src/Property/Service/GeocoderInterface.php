<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;

interface GeocoderInterface
{
    /** @return AddressSuggestion[] */
    public function suggest(string $query): array;

    public function reverse(float $lat, float $lng): ?Address;
}
