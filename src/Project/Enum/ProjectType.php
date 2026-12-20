<?php

declare(strict_types=1);

namespace App\Project\Enum;

enum ProjectType: string
{
    case SALE = 'sale';
    case RENTAL = 'rental';
    case RENOVATION = 'renovation';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::SALE => 'Vente',
            self::RENTAL => 'Location',
            self::RENOVATION => 'Rénovation / travaux',
            self::OTHER => 'Autre',
        };
    }
}
