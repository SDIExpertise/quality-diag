<?php

declare(strict_types=1);

namespace App\Pricing\Service;

use App\Diagnostic\Entity\Diagnostic;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PriceQuote;
use App\Pricing\Calculator\PricingContext;

final class PricingSimulator
{
    public function __construct(private readonly PriceCalculator $calculator)
    {
    }

    public function simulate(Diagnostic $diagnostic, PricingContext $context): PriceQuote
    {
        return $this->calculator->calculate($diagnostic, $context);
    }
}
