<?php

declare(strict_types=1);

namespace App\Tests\Shared\Clock;

use App\Shared\Clock\FrozenClock;
use PHPUnit\Framework\TestCase;

final class FrozenClockTest extends TestCase
{
    public function testReturnsFrozenInstant(): void
    {
        $instant = new \DateTimeImmutable('2026-12-19T10:00:00+00:00');
        $clock = new FrozenClock($instant);

        self::assertSame($instant, $clock->now());
    }

    public function testCanBeAdvanced(): void
    {
        $clock = new FrozenClock(new \DateTimeImmutable('2026-01-01T00:00:00+00:00'));
        $next = new \DateTimeImmutable('2026-01-02T00:00:00+00:00');
        $clock->set($next);

        self::assertSame($next, $clock->now());
    }
}
