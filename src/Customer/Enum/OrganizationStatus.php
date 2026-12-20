<?php

declare(strict_types=1);

namespace App\Customer\Enum;

enum OrganizationStatus: string
{
    case ACTIVE    = 'active';
    case INACTIVE  = 'inactive';
    case SUSPENDED = 'suspended';
}
