<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Shared\Money\Money;

final class VatCalculator
{
    public function __construct(private readonly string $defaultRate = '0.20')
    {
        if (!preg_match('/^\d+(\.\d+)?$/', $this->defaultRate)) {
            throw new \InvalidArgumentException(sprintf('Invalid VAT rate "%s".', $this->defaultRate));
        }
    }

    public function compute(Money $ht, ?string $rate = null): Money
    {
        $applied = $rate ?? $this->defaultRate;
        if (!preg_match('/^\d+(\.\d+)?$/', $applied)) {
            throw new \InvalidArgumentException(sprintf('Invalid VAT rate "%s".', $applied));
        }
        return $ht->multiply($applied);
    }
}
