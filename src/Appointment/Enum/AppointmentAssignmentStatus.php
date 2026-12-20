<?php

declare(strict_types=1);

namespace App\Appointment\Enum;

enum AppointmentAssignmentStatus: string
{
    case UNASSIGNED  = 'unassigned';
    case ASSIGNED    = 'assigned';
    case REASSIGNED  = 'reassigned';
}
