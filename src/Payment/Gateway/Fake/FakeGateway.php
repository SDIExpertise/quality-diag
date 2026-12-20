<?php

declare(strict_types=1);

namespace App\Payment\Gateway\Fake;

use App\Order\Entity\Order;
use App\Payment\Entity\Payment;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Gateway\PaymentGatewayException;
use App\Payment\Gateway\PaymentGatewayInterface;
use App\Payment\Gateway\PaymentIntentDescriptor;
use App\Payment\Gateway\WebhookEvent;
use App\Security\Webhook\WebhookSignatureVerifier;

/**
 * Deterministic in-process gateway used for development and tests.
 *
 * Signature: HMAC-SHA256(payload, secret). Payload is JSON:
 *   { "event_id": "...", "provider_reference": "...", "status": "paid|failed|cancelled" }
 */
final class FakeGateway implements PaymentGatewayInterface
{
    public const NAME = 'fake';

    public function __construct(
        private readonly WebhookSignatureVerifier $verifier,
        private readonly string $sharedSecret,
    ) {
    }

    public function name(): string
    {
        return self::NAME;
    }

    public function createIntent(Order $order, Payment $payment, string $returnUrl, string $cancelUrl): PaymentIntentDescriptor
    {
        $reference = 'fake_'.$payment->id()->toBase32();

        return new PaymentIntentDescriptor(
            providerReference: $reference,
            redirectUrl: $returnUrl.'?payment='.$reference,
            returnUrl: $returnUrl,
        );
    }

    public function parseWebhook(string $rawPayload, string $signature): WebhookEvent
    {
        if (!$this->verifier->verify($rawPayload, $this->sharedSecret, $signature)) {
            throw new PaymentGatewayException('Invalid fake webhook signature.');
        }

        /** @var array{event_id?: string, provider_reference?: string, status?: string}|null $decoded */
        $decoded = json_decode($rawPayload, true);
        if (!is_array($decoded) || !isset($decoded['event_id'], $decoded['provider_reference'], $decoded['status'])) {
            throw new PaymentGatewayException('Malformed fake webhook payload.');
        }

        $status = PaymentStatus::tryFrom((string) $decoded['status'])
            ?? throw new PaymentGatewayException('Unknown payment status in fake webhook.');

        return new WebhookEvent(
            provider: self::NAME,
            eventId: (string) $decoded['event_id'],
            providerReference: (string) $decoded['provider_reference'],
            status: $status,
            rawPayload: $rawPayload,
        );
    }
}
