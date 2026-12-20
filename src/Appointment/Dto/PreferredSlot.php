<?php

declare(strict_types=1);

namespace App\Appointment\Dto;

use App\Appointment\Enum\PreferredTimeRange;

final class PreferredSlot implements \JsonSerializable
{
    public function __construct(
        public readonly string $date,
        public readonly PreferredTimeRange $timeRange,
        public readonly ?string $comment = null,
    ) {}

    public function jsonSerialize(): array
    {
        return [
            'date'      => $this->date,
            'timeRange' => $this->timeRange->value,
            'comment'   => $this->comment,
        ];
    }

    public static function fromArray(array $data): self
    {
        return new self(
            date: $data['date'],
            timeRange: PreferredTimeRange::from($data['timeRange']),
            comment: $data['comment'] ?? null,
        );
    }
}
