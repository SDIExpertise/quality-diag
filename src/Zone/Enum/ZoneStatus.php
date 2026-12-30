<?php

declare(strict_types=1);

namespace App\Zone\Enum;

enum ZoneStatus: string
{
    case EnZone = 'en_zone';
    case Supplement = 'supplement';
    case HorsZone = 'hors_zone';

    public function label(): string
    {
        return match ($this) {
            self::EnZone => 'En zone',
            self::Supplement => 'Supplément',
            self::HorsZone => 'Hors zone',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::EnZone => '#16a34a',
            self::Supplement => '#d97706',
            self::HorsZone => '#dc2626',
        };
    }
}
