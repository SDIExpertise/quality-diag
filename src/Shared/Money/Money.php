<?php

declare(strict_types=1);

namespace App\Shared\Money;

final class Money implements \Stringable
{
    private const SCALE = 2;

    public readonly string $amount;

    public function __construct(string $amount, public readonly Currency $currency)
    {
        if (!preg_match('/^-?\d+(\.\d+)?$/', $amount)) {
            throw new \InvalidArgumentException(sprintf('Invalid decimal amount "%s".', $amount));
        }
        $this->amount = bcadd($amount, '0', self::SCALE);
    }

    public static function of(string $amount, ?Currency $currency = null): self
    {
        return new self($amount, $currency ?? Currency::eur());
    }

    public function add(self $other): self
    {
        $this->assertSameCurrency($other);
        return new self(bcadd($this->amount, $other->amount, self::SCALE), $this->currency);
    }

    public function sub(self $other): self
    {
        $this->assertSameCurrency($other);
        return new self(bcsub($this->amount, $other->amount, self::SCALE), $this->currency);
    }

    public function multiply(string $factor): self
    {
        if (!preg_match('/^-?\d+(\.\d+)?$/', $factor)) {
            throw new \InvalidArgumentException(sprintf('Invalid factor "%s".', $factor));
        }
        return new self(bcmul($this->amount, $factor, self::SCALE), $this->currency);
    }

    public function equals(self $other): bool
    {
        return $this->currency->equals($other->currency)
            && bccomp($this->amount, $other->amount, self::SCALE) === 0;
    }

    public function format(): string
    {
        return sprintf('%s %s', $this->amount, $this->currency->code);
    }

    public function __toString(): string
    {
        return $this->format();
    }

    private function assertSameCurrency(self $other): void
    {
        if (!$this->currency->equals($other->currency)) {
            throw new \DomainException(sprintf(
                'Currency mismatch: %s vs %s.',
                $this->currency->code,
                $other->currency->code,
            ));
        }
    }
}
