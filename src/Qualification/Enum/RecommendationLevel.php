<?php

declare(strict_types=1);

namespace App\Qualification\Enum;

enum RecommendationLevel: string
{
    case APPLICABLE            = 'applicable';
    case POTENTIALLY_APPLICABLE = 'potentially_applicable';
    case NOT_APPLICABLE        = 'not_applicable';
    case INSUFFICIENT_DATA     = 'insufficient_data';
    case NEEDS_HUMAN_REVIEW    = 'needs_human_review';

    public function label(): string
    {
        return match ($this) {
            self::APPLICABLE             => 'Applicable',
            self::POTENTIALLY_APPLICABLE => 'Potentiellement applicable',
            self::NOT_APPLICABLE         => 'Non applicable',
            self::INSUFFICIENT_DATA      => 'Données insuffisantes',
            self::NEEDS_HUMAN_REVIEW     => 'Vérification humaine nécessaire',
        };
    }

    public function isVisible(): bool
    {
        return $this !== self::NOT_APPLICABLE;
    }
}
