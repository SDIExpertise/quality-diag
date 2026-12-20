<?php

declare(strict_types=1);

namespace App\Appointment\Enum;

enum AppointmentProposalStatus: string
{
    case PENDING   = 'pending';
    case SENT      = 'sent';
    case ACCEPTED  = 'accepted';
    case REFUSED   = 'refused';
    case WITHDRAWN = 'withdrawn';
}
