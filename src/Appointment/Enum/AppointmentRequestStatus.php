<?php

declare(strict_types=1);

namespace App\Appointment\Enum;

enum AppointmentRequestStatus: string
{
    case PENDING_PROPOSAL = 'pending_proposal';
    case PROPOSAL_SENT    = 'proposal_sent';
    case CONFIRMED        = 'confirmed';
    case REFUSED          = 'refused';
    case CANCELLED        = 'cancelled';
}
