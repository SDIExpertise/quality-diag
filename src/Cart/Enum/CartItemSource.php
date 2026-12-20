<?php

declare(strict_types=1);

namespace App\Cart\Enum;

enum CartItemSource: string
{
    case UNIT = 'unit';
    case PACKAGE = 'package';
}
