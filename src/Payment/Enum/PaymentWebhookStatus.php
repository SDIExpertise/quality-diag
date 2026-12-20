<?php

declare(strict_types=1);

namespace App\Payment\Enum;

enum PaymentWebhookStatus: string
{
    case RECEIVED = 'received';
    case PROCESSED = 'processed';
    case IGNORED = 'ignored';
    case FAILED = 'failed';
}
