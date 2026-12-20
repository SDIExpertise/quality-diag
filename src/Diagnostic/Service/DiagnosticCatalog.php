<?php

declare(strict_types=1);

namespace App\Diagnostic\Service;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Repository\DiagnosticRepository;

final class DiagnosticCatalog
{
    public function __construct(private readonly DiagnosticRepository $repository)
    {
    }

    /** @return list<Diagnostic> */
    public function listActive(): array
    {
        return $this->repository->findActiveCatalog();
    }

    public function findByReference(string $reference): ?Diagnostic
    {
        return $this->repository->findOneByReference($reference);
    }
}
