<?php

declare(strict_types=1);

namespace App\Property\Enum;

enum PropertyType: string
{
    case APARTMENT = 'apartment';
    case HOUSE = 'house';
    case COMMERCIAL = 'commercial';
    case BUILDING = 'building';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::APARTMENT => 'Appartement',
            self::HOUSE => 'Maison',
            self::COMMERCIAL => 'Local professionnel',
            self::BUILDING => 'Immeuble',
            self::OTHER => 'Autre',
        };
    }
}
