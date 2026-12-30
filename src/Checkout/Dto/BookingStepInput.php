<?php

declare(strict_types=1);

namespace App\Checkout\Dto;

final class BookingStepInput
{
    /**
     * @param list<array{date: string, start: string, end: string}> $requestedSlots
     * @param array{date: string, start: string, end: string}|null  $assainissementSlot
     */
    public function __construct(
        public readonly string $firstName,
        public readonly string $lastName,
        public readonly string $email,
        public readonly string $phone,
        public readonly ?string $selectedSlotId = null,
        public readonly bool $paidOnline = false,
        public readonly ?string $additionalInformation = null,
        public readonly bool $consentGiven = false,
        public readonly bool $cgvAccepted = false,
        public readonly bool $expressReport = false,
        public readonly ?bool $ademeConsent = null,
        public readonly array $requestedSlots = [],
        public readonly ?array $assainissementSlot = null,
    ) {
    }
}
