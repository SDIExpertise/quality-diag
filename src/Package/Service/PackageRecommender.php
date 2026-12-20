<?php

declare(strict_types=1);

namespace App\Package\Service;

use App\Package\Entity\DiagnosticPackage;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;

final class PackageRecommender
{
    public function __construct(
        private readonly DiagnosticPackageRepository $packages,
    ) {
    }

    /**
     * @return list<DiagnosticPackage>
     */
    public function eligibleFor(ProjectType $projectType, \DateTimeImmutable $at, ?PropertyType $propertyType = null): array
    {
        $all = $this->packages->findEligible($projectType, $at);
        if (null === $propertyType || PropertyType::OTHER === $propertyType) {
            return $all;
        }

        $filtered = array_values(array_filter(
            $all,
            static fn (DiagnosticPackage $p): bool => self::matchesPropertyType($p, $propertyType),
        ));

        return [] !== $filtered ? $filtered : $all;
    }

    private static function matchesPropertyType(DiagnosticPackage $package, PropertyType $propertyType): bool
    {
        $name = mb_strtolower($package->name());

        return match ($propertyType) {
            PropertyType::HOUSE => str_contains($name, 'maison'),
            PropertyType::APARTMENT => str_contains($name, 'appartement'),
            PropertyType::COMMERCIAL => str_contains($name, 'commerc') || str_contains($name, 'locaux'),
            PropertyType::BUILDING => str_contains($name, 'immeuble') || str_contains($name, 'maison'),
            PropertyType::OTHER => true,
        };
    }
}
