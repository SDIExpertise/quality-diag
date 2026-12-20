<?php

declare(strict_types=1);

namespace App\Checkout\Enum;

/**
 * Checkout state machine (PRD §16.1).
 */
enum CheckoutState: string
{
    case STARTED = 'started';
    case PROJECT_COMPLETED = 'project_completed';
    case PROPERTY_COMPLETED = 'property_completed';
    case QUALIFICATION_COMPLETED = 'qualification_completed';
    case CART_CONFIGURED = 'cart_configured';
    case APPOINTMENT_SELECTED = 'appointment_selected';
    case CUSTOMER_INFORMATION_COMPLETED = 'customer_information_completed';
    case PENDING_PAYMENT = 'pending_payment';
    case COMPLETED = 'completed';
    case ABANDONED = 'abandoned';
    case EXPIRED = 'expired';

    public function isTerminal(): bool
    {
        return match ($this) {
            self::COMPLETED, self::ABANDONED, self::EXPIRED => true,
            default => false,
        };
    }
}
