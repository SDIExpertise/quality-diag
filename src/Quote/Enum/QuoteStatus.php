<?php

declare(strict_types=1);

namespace App\Quote\Enum;

enum QuoteStatus: string
{
    case NEW = 'new';
    case CONTACTED = 'contacted';
    case CONVERTED = 'converted';
    case LOST = 'lost';

    public function label(): string
    {
        return match ($this) {
            self::NEW => 'Nouveau',
            self::CONTACTED => 'Contacté',
            self::CONVERTED => 'Converti',
            self::LOST => 'Perdu',
        };
    }
}
