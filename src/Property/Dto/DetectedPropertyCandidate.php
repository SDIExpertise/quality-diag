<?php

declare(strict_types=1);

namespace App\Property\Dto;

use App\Property\Enum\PropertyType;

final readonly class DetectedPropertyCandidate
{
    public function __construct(
        public string $source,
        public string $sourceLabel,
        public ?string $dpeNumber,
        public ?PropertyType $propertyType,
        public ?int $surface,
        public ?int $constructionYear,
        public ?string $constructionPeriod,
        public ?int $floor,
        public ?string $complement,
        public ?string $dpeClass,
        public ?string $dpeDate,
    ) {
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'source' => $this->source,
            'sourceLabel' => $this->sourceLabel,
            'dpeNumber' => $this->dpeNumber,
            'propertyType' => $this->propertyType?->value,
            'propertyTypeLabel' => $this->propertyType?->label(),
            'surface' => $this->surface,
            'constructionYear' => $this->constructionYear,
            'constructionPeriod' => $this->constructionPeriod,
            'floor' => $this->floor,
            'complement' => $this->complement,
            'dpeClass' => $this->dpeClass,
            'dpeDate' => $this->dpeDate,
        ];
    }
}
