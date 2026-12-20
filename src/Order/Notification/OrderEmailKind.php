<?php

declare(strict_types=1);

namespace App\Order\Notification;

enum OrderEmailKind: string
{
    case ORDER_CONFIRMATION = 'order_confirmation';
    case PAYMENT_RECEIVED = 'payment_received';
    case APPOINTMENT_CONFIRMED = 'appointment_confirmed';
}
