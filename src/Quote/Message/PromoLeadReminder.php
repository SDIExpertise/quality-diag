<?php

declare(strict_types=1);

namespace App\Quote\Message;

final readonly class PromoLeadReminder
{
    public function __construct(
        public string $leadId,
        public string $email,
        public string $promoCode,
        public string $checkoutUrl,
        public string $reminderType, // '24h' or '1h'
    ) {
    }
}
