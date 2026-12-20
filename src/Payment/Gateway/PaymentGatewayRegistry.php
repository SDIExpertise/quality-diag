<?php

declare(strict_types=1);

namespace App\Payment\Gateway;

/**
 * Resolves gateways by name. Gateways are auto-registered via container tag.
 */
final class PaymentGatewayRegistry
{
    /** @var array<string, PaymentGatewayInterface> */
    private array $gateways = [];

    /** @param iterable<PaymentGatewayInterface> $gateways */
    public function __construct(iterable $gateways)
    {
        foreach ($gateways as $gateway) {
            $this->gateways[$gateway->name()] = $gateway;
        }
    }

    public function get(string $name): PaymentGatewayInterface
    {
        return $this->gateways[$name]
            ?? throw new PaymentGatewayException(sprintf('Unknown payment gateway "%s".', $name));
    }

    public function has(string $name): bool
    {
        return isset($this->gateways[$name]);
    }
}
