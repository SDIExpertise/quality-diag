<?php

declare(strict_types=1);

namespace App\Property\Dto;

final readonly class PropertyEnrichmentResult
{
    public const string STATUS_SINGLE = 'single_match';
    public const string STATUS_MULTIPLE = 'multiple_matches';
    public const string STATUS_FALLBACK = 'fallback_building';
    public const string STATUS_NOT_FOUND = 'not_found';

    /** @param list<DetectedPropertyCandidate> $candidates */
    public function __construct(
        public string $status,
        public array $candidates = [],
        public ?string $sourceNotice = null,
    ) {
    }

    public static function notFound(): self
    {
        return new self(self::STATUS_NOT_FOUND);
    }
}
