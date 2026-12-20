<?php

declare(strict_types=1);

namespace App\Qualification\Dto;

use App\Qualification\Enum\RecommendationLevel;

final readonly class QualificationResult
{
    public function __construct(
        public string $diagnosticReference,
        public string $diagnosticName,
        public RecommendationLevel $recommendation,
        public int $priority,
        public ?string $note,
    ) {
    }

    public function isApplicable(): bool
    {
        return $this->recommendation === RecommendationLevel::APPLICABLE;
    }

    public function isPotential(): bool
    {
        return $this->recommendation === RecommendationLevel::POTENTIALLY_APPLICABLE;
    }

    public function needsReview(): bool
    {
        return $this->recommendation === RecommendationLevel::NEEDS_HUMAN_REVIEW;
    }
}
