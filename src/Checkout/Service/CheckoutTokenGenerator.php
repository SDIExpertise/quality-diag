<?php

declare(strict_types=1);

namespace App\Checkout\Service;

final class CheckoutTokenGenerator
{
    /**
     * Generates a cryptographically secure clear token and its stored SHA-256 hash.
     * The clear value is handed to the client once (link / cookie) and never stored.
     *
     * @return array{clear: string, hash: string}
     */
    public function generate(): array
    {
        $clear = bin2hex(random_bytes(32));

        return [
            'clear' => $clear,
            'hash' => $this->hash($clear),
        ];
    }

    public function hash(string $clear): string
    {
        return hash('sha256', $clear);
    }
}
