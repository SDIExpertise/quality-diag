<?php

declare(strict_types=1);

namespace App\Shared\Identifier;

use Symfony\Component\Uid\Ulid as SymfonyUlid;

final class Ulid
{
    private function __construct(public readonly SymfonyUlid $value)
    {
    }

    public static function generate(): self
    {
        return new self(new SymfonyUlid());
    }

    public static function fromString(string $ulid): self
    {
        return new self(SymfonyUlid::fromString($ulid));
    }

    public function toString(): string
    {
        return (string) $this->value;
    }

    public function equals(self $other): bool
    {
        return $this->value->equals($other->value);
    }
}
