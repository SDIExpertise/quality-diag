<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;

final readonly class AddressSuggestion
{
    public function __construct(
        public string $label,
        public Address $address,
        public float $lat,
        public float $lng,
        public ?string $banId = null,
        public ?string $cityCode = null,
    ) {}
}
