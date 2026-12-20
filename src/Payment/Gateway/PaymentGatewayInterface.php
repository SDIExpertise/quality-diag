<?php

declare(strict_types=1);

namespace App\Payment\Gateway;

use App\Order\Entity\Order;
use App\Payment\Entity\Payment;

/**
 * Abstraction over payment providers (PRD §16.1 PaymentGatewayInterface).
 */
interface PaymentGatewayInterface
{
    public function name(): string;

    /**
     * Create a provider-side intent/session for the given order + payment aggregate.
     */
    public function createIntent(Order $order, Payment $payment, string $returnUrl, string $cancelUrl): PaymentIntentDescriptor;

    /**
     * Decode and verify an incoming webhook request. Must throw PaymentGatewayException if invalid.
     */
    public function parseWebhook(string $rawPayload, string $signature): WebhookEvent;
}
