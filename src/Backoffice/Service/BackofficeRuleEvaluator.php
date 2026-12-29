<?php

declare(strict_types=1);

namespace App\Backoffice\Service;

use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;
use App\Qualification\Entity\QualificationRule;
use App\Qualification\Enum\RecommendationLevel;

/**
 * Evaluates qualification rule conditions against scalar simulation inputs.
 * Avoids constructing full domain entities (Project/Property) for BO previews.
 */
final class BackofficeRuleEvaluator
{
    public function evaluate(
        QualificationRule $rule,
        ProjectType $projectType,
        PropertyType $propertyType,
        ?int $surface,
        ?int $constructionYear,
    ): RecommendationLevel {
        $conditions = $rule->conditions();

        // project_types — hard condition
        $allowedProjects = $conditions['project_types'] ?? [];
        if ([] !== $allowedProjects && !in_array($projectType->value, $allowedProjects, true)) {
            return RecommendationLevel::NOT_APPLICABLE;
        }

        // property_types — hard condition
        $allowedProperties = $conditions['property_types'] ?? [];
        if ([] !== $allowedProperties && !in_array($propertyType->value, $allowedProperties, true)) {
            return RecommendationLevel::NOT_APPLICABLE;
        }

        // construction_year_before — data-dependent
        if (isset($conditions['construction_year_before'])) {
            if (null === $constructionYear) {
                return RecommendationLevel::INSUFFICIENT_DATA;
            }
            if ($constructionYear >= (int) $conditions['construction_year_before']) {
                return RecommendationLevel::NOT_APPLICABLE;
            }
        }

        // construction_year_from — data-dependent
        if (isset($conditions['construction_year_from'])) {
            if (null === $constructionYear) {
                return RecommendationLevel::INSUFFICIENT_DATA;
            }
            if ($constructionYear < (int) $conditions['construction_year_from']) {
                return RecommendationLevel::NOT_APPLICABLE;
            }
        }

        // surface_min — data-dependent
        if (isset($conditions['surface_min'])) {
            if (null === $surface) {
                return RecommendationLevel::INSUFFICIENT_DATA;
            }
            if ($surface < (int) $conditions['surface_min']) {
                return RecommendationLevel::NOT_APPLICABLE;
            }
        }

        // surface_max — data-dependent
        if (isset($conditions['surface_max'])) {
            if (null === $surface) {
                return RecommendationLevel::INSUFFICIENT_DATA;
            }
            if ($surface > (int) $conditions['surface_max']) {
                return RecommendationLevel::NOT_APPLICABLE;
            }
        }

        return $rule->recommendationLevel();
    }
}
