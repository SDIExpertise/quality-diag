<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Shared\Money\Money;

final class DiscountCalculator
{
    public function __construct(private readonly string $onlinePaymentRate = '0.05')
    {
        if (!preg_match('/^\d+(\.\d+)?$/', $this->onlinePaymentRate)) {
            throw new \InvalidArgumentException(sprintf('Invalid discount rate "%s".', $this->onlinePaymentRate));
        }
    }

    public function onlinePayment(Money $subtotalHt, bool $eligible): Money
    {
        if (!$eligible) {
            return Money::of('0', $subtotalHt->currency);
        }
        return $subtotalHt->multiply($this->onlinePaymentRate);
    }
}
