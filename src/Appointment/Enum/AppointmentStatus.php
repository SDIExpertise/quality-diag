<?php

declare(strict_types=1);

namespace App\Appointment\Enum;

enum AppointmentStatus: string
{
    case AVAILABLE  = 'available';
    case HELD       = 'held';
    case CONFIRMED  = 'confirmed';
    case RESCHEDULED = 'rescheduled';
    case CANCELLED  = 'cancelled';
    case COMPLETED  = 'completed';
}
