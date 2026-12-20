<?php

declare(strict_types=1);

namespace App\Order\Enum;

/**
 * Payment lifecycle at the order level (PRD §16.3).
 */
enum OrderPaymentStatus: string
{
    case PENDING = 'pending';
    case PROCESSING = 'processing';
    case AUTHORIZED = 'authorized';
    case PAID = 'paid';
    case FAILED = 'failed';
    case CANCELLED = 'cancelled';
    case PARTIALLY_REFUNDED = 'partially_refunded';
    case REFUNDED = 'refunded';
}
