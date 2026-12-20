<?php

declare(strict_types=1);

namespace App\Appointment\Enum;

enum PreferredTimeRange: string
{
    case MORNING   = 'morning';
    case AFTERNOON = 'afternoon';
    case FULL_DAY  = 'full_day';
}
