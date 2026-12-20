<?php

declare(strict_types=1);

namespace App\Order\Enum;

/**
 * Order lifecycle (PRD §16.2).
 */
enum OrderStatus: string
{
    case DRAFT = 'draft';
    case PENDING_CONFIRMATION = 'pending_confirmation';
    case PENDING_PAYMENT = 'pending_payment';
    case CONFIRMED = 'confirmed';
    case SCHEDULED = 'scheduled';
    case IN_PROGRESS = 'in_progress';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';

    public function isTerminal(): bool
    {
        return match ($this) {
            self::COMPLETED, self::CANCELLED => true,
            default => false,
        };
    }
}
