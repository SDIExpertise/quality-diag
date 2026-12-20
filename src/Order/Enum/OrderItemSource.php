<?php

declare(strict_types=1);

namespace App\Order\Enum;

enum OrderItemSource: string
{
    case UNIT = 'unit';
    case PACKAGE = 'package';
}
