<?php

declare(strict_types=1);

namespace App\Security\Webhook;

final class WebhookSignatureVerifier
{
    public function __construct(
        private readonly string $algorithm = 'sha256',
    ) {
    }

    public function sign(string $payload, string $secret): string
    {
        return hash_hmac($this->algorithm, $payload, $secret);
    }

    public function verify(string $payload, string $secret, string $providedSignature): bool
    {
        if ('' === $providedSignature) {
            return false;
        }

        $expected = $this->sign($payload, $secret);

        return hash_equals($expected, $providedSignature);
    }
}
