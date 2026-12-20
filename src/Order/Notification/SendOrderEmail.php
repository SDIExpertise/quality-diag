<?php

declare(strict_types=1);

namespace App\Order\Notification;

final readonly class SendOrderEmail
{
    public function __construct(
        public string $orderId,
        public OrderEmailKind $kind,
    ) {
    }
}
