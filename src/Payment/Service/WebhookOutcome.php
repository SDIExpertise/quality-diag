<?php

declare(strict_types=1);

namespace App\Payment\Service;

enum WebhookOutcome: string
{
    case PROCESSED = 'processed';
    case DUPLICATE = 'duplicate';
    case IGNORED = 'ignored';
}
