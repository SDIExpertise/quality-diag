<?php

declare(strict_types=1);

namespace App\Zone\Enum;

enum AssignmentCriterion: string
{
    case PlusProchemKm = 'plus_proche_km';
    case PlusRapideMin = 'plus_rapide_min';

    public function label(): string
    {
        return match ($this) {
            self::PlusProchemKm => 'Plus proche en km',
            self::PlusRapideMin => 'Plus rapide en minutes',
        };
    }
}
