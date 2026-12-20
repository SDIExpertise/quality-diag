<?php

declare(strict_types=1);

namespace App\Payment\Enum;

/**
 * Payment lifecycle at the provider level (PRD §16.3).
 */
enum PaymentStatus: string
{
    case PENDING = 'pending';
    case PROCESSING = 'processing';
    case AUTHORIZED = 'authorized';
    case PAID = 'paid';
    case FAILED = 'failed';
    case CANCELLED = 'cancelled';
    case PARTIALLY_REFUNDED = 'partially_refunded';
    case REFUNDED = 'refunded';

    public function isTerminal(): bool
    {
        return match ($this) {
            self::PAID, self::FAILED, self::CANCELLED, self::REFUNDED => true,
            default => false,
        };
    }
}
