<?php

declare(strict_types=1);

namespace App\Quote\Enum;

enum QuoteDeliveryChannel: string
{
    case PDF = 'pdf';
    case EMAIL = 'email';
    case BOTH = 'both';

    public function label(): string
    {
        return match ($this) {
            self::PDF => 'Téléchargement PDF',
            self::EMAIL => 'Envoi par e-mail',
            self::BOTH => 'PDF + e-mail',
        };
    }
}
