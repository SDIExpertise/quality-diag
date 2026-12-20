<?php

declare(strict_types=1);

namespace App\Checkout\Enum;

enum CheckoutStep: string
{
    case PROJECT = 'project';
    case DIAGNOSTICS = 'diagnostics';
    case BOOKING = 'booking';
}
