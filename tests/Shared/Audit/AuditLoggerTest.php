<?php

declare(strict_types=1);

namespace App\Tests\Shared\Audit;

use App\Shared\Audit\AuditLogger;
use App\Shared\Audit\Entity\AuditLog;
use App\Shared\Clock\FrozenClock;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;

final class AuditLoggerTest extends TestCase
{
    public function testLogPersistsAndFlushesEntry(): void
    {
        $em = $this->createMock(EntityManagerInterface::class);
        $clock = new FrozenClock(new \DateTimeImmutable('2026-12-19T10:00:00+00:00'));

        $em->expects(self::once())->method('persist')->with(self::isInstanceOf(AuditLog::class));
        $em->expects(self::once())->method('flush');

        $logger = new AuditLogger($em, $clock);
        $entry = $logger->log(
            action: 'checkout.started',
            subjectType: 'CheckoutSession',
            subjectId: '01JABC',
            payload: ['step' => 1],
            actor: 'guest',
        );

        self::assertSame('checkout.started', $entry->action());
        self::assertSame('CheckoutSession', $entry->subjectType());
        self::assertSame('01JABC', $entry->subjectId());
        self::assertSame(['step' => 1], $entry->payload());
        self::assertSame('guest', $entry->actor());
        self::assertSame($clock->now(), $entry->occurredAt());
    }
}
