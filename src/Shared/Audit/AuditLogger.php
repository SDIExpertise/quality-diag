<?php

declare(strict_types=1);

namespace App\Shared\Audit;

use App\Shared\Audit\Entity\AuditLog;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;

final class AuditLogger
{
    public function __construct(
        private EntityManagerInterface $em,
        private ClockInterface $clock,
    ) {
    }

    public function log(
        string $action,
        string $subjectType,
        string $subjectId,
        array $payload = [],
        ?string $actor = null,
    ): AuditLog {
        $entry = new AuditLog(
            $this->clock->now(),
            $actor,
            $action,
            $subjectType,
            $subjectId,
            $payload,
        );
        $this->em->persist($entry);
        $this->em->flush();

        return $entry;
    }
}
