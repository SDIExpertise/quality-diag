<?php

declare(strict_types=1);

namespace App\Pricing\Enum;

enum CalculationType: string
{
    case FLAT = 'flat';
    case PER_SURFACE_BRACKET = 'per_surface_bracket';
    case PER_LOT = 'per_lot';
}
