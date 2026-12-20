<?php

declare(strict_types=1);

namespace App\Payment\Gateway;

/**
 * Immutable descriptor returned by a gateway after creating a provider-side intent.
 */
final class PaymentIntentDescriptor
{
    public function __construct(
        public readonly string $providerReference,
        public readonly string $redirectUrl,
        public readonly ?string $returnUrl = null,
    ) {
    }
}
