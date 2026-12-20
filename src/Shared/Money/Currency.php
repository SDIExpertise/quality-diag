<?php

declare(strict_types=1);

namespace App\Shared\Money;

final class Currency
{
    public function __construct(public readonly string $code)
    {
        if (!preg_match('/^[A-Z]{3}$/', $code)) {
            throw new \InvalidArgumentException(sprintf('Invalid ISO 4217 currency code "%s".', $code));
        }
    }

    public static function eur(): self
    {
        return new self('EUR');
    }

    public function equals(self $other): bool
    {
        return $this->code === $other->code;
    }
}
