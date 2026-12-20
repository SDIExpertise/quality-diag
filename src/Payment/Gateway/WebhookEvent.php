<?php

declare(strict_types=1);

namespace App\Payment\Gateway;

use App\Payment\Enum\PaymentStatus;

/**
 * Normalized webhook event decoded by a gateway.
 */
final class WebhookEvent
{
    public function __construct(
        public readonly string $provider,
        public readonly string $eventId,
        public readonly string $providerReference,
        public readonly PaymentStatus $status,
        public readonly string $rawPayload,
    ) {
    }
}
