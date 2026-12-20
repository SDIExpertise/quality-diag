<?php

declare(strict_types=1);

namespace App\Pricing\Enum;

enum PriceStatus: string
{
    case ESTIMATED = 'estimated';
    case FINAL = 'final';
    case PENDING_REVIEW = 'pending_review';
}
