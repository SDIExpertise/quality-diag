<?php

declare(strict_types=1);

namespace App\Tests\Security\Webhook;

use App\Security\Webhook\WebhookSignatureVerifier;
use PHPUnit\Framework\TestCase;

final class WebhookSignatureVerifierTest extends TestCase
{
    public function testVerifyAcceptsExpectedSignature(): void
    {
        $verifier = new WebhookSignatureVerifier();
        $payload = '{"event":"payment.succeeded"}';
        $secret = 'whsec_test_123';
        $signature = $verifier->sign($payload, $secret);

        self::assertTrue($verifier->verify($payload, $secret, $signature));
    }

    public function testVerifyRejectsTamperedPayload(): void
    {
        $verifier = new WebhookSignatureVerifier();
        $secret = 'whsec_test_123';
        $signature = $verifier->sign('original', $secret);

        self::assertFalse($verifier->verify('tampered', $secret, $signature));
    }

    public function testVerifyRejectsEmptySignature(): void
    {
        $verifier = new WebhookSignatureVerifier();

        self::assertFalse($verifier->verify('payload', 'secret', ''));
    }

    public function testVerifyRejectsWrongSecret(): void
    {
        $verifier = new WebhookSignatureVerifier();
        $signature = $verifier->sign('payload', 'secret-a');

        self::assertFalse($verifier->verify('payload', 'secret-b', $signature));
    }
}
