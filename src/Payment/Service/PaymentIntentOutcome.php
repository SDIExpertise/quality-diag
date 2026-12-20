<?php

declare(strict_types=1);

namespace App\Payment\Service;

use App\Payment\Entity\Payment;
use App\Payment\Gateway\PaymentIntentDescriptor;

final class PaymentIntentOutcome
{
    public function __construct(
        public readonly Payment $payment,
        public readonly PaymentIntentDescriptor $descriptor,
    ) {
    }
}
