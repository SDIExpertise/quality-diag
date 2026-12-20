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

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Brouillon',
            self::PENDING_CONFIRMATION => 'À confirmer',
            self::PENDING_PAYMENT => 'En attente de paiement',
            self::CONFIRMED => 'En cours de traitement',
            self::SCHEDULED => 'Planifiée',
            self::IN_PROGRESS => 'En cours',
            self::COMPLETED => 'Terminée',
            self::CANCELLED => 'Annulée',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::DRAFT, self::PENDING_CONFIRMATION, self::PENDING_PAYMENT => 'secondary',
            self::CONFIRMED, self::IN_PROGRESS => 'warning',
            self::SCHEDULED => 'info',
            self::COMPLETED => 'success',
            self::CANCELLED => 'danger',
        };
    }
}
