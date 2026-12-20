<?php

declare(strict_types=1);

namespace App\Package\Enum;

enum PackagePricingMode: string
{
    case FIXED = 'fixed';
    case SUM_WITH_DISCOUNT = 'sum_with_discount';
}
