<?php

declare(strict_types=1);

namespace App\Checkout\Dto;

use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;

final class ProjectStepInput
{
    /**
     * @param array<string, mixed> $characteristics
     */
    public function __construct(
        public readonly ProjectType $projectType,
        public readonly PropertyType $propertyType,
        public readonly string $street,
        public readonly string $postalCode,
        public readonly string $city,
        public readonly string $country,
        public readonly ?string $complement = null,
        public readonly ?int $surface = null,
        public readonly ?int $constructionYear = null,
        public readonly ?int $floor = null,
        public readonly ?int $roomCount = null,
        public readonly ?int $levelCount = null,
        public readonly array $characteristics = [],
        public readonly ?string $additionalInformation = null,
    ) {
    }
}
