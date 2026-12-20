<?php

declare(strict_types=1);

namespace App\Customer\Enum;

enum CustomerType: string
{
    case INDIVIDUAL   = 'individual';
    case PROFESSIONAL = 'professional';
}
