<?php

declare(strict_types=1);

namespace App\Package\Service;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Project\Enum\ProjectType;

final class PackageRecommender
{
    public function __construct(
        private readonly DiagnosticPackageRepository $packages,
    ) {
    }

    /**
     * @return list<DiagnosticPackage>
     */
    public function eligibleFor(ProjectType $projectType, \DateTimeImmutable $at): array
    {
        return $this->packages->findEligible($projectType, $at);
    }
}
