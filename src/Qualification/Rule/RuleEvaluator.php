<?php

declare(strict_types=1);

namespace App\Qualification\Rule;

use App\Diagnostic\Repository\DiagnosticRepository;
use App\Project\Entity\Project;
use App\Property\Entity\Property;
use App\Qualification\Dto\QualificationResult;
use App\Qualification\Entity\QualificationRule;
use App\Qualification\Enum\RecommendationLevel;

/**
 * Moteur déterministe d'évaluation des règles de qualification (PRD §6, architecture 7.2).
 *
 * Chaque règle porte un DSL de conditions JSON :
 *   project_types          : list<string>|null  — valeurs de ProjectType
 *   property_types         : list<string>|null  — valeurs de PropertyType
 *   construction_year_before : int|null         — année de construction < valeur
 *   construction_year_from   : int|null         — année de construction >= valeur
 *   surface_min            : float|null         — surface >= valeur (m2)
 *   surface_max            : float|null         — surface <= valeur
 *   department_codes       : list<string>|null  — 2 premiers chiffres du code postal
 *
 * Logique :
 *   - Condition de type hard (project/property type) → NOT_APPLICABLE si non satisfaite
 *   - Condition de type data-dependent (year, surface, dpt) → INSUFFICIENT_DATA si
 *     la donnée est absente et que la contrainte est définie
 *   - Si toutes les conditions passent → recommendation issue de rule.result
 */
final class RuleEvaluator
{
    public function __construct(
        private readonly RuleVersioning $versioning,
        private readonly DiagnosticRepository $diagnostics,
    ) {
    }

    /**
     * Évalue toutes les règles effectives à $at pour le projet + bien donnés.
     *
     * @return list<QualificationResult> triée par priorité ASC puis par référence
     */
    public function evaluateAll(
        Project $project,
        Property $property,
        \DateTimeImmutable $at,
    ): array {
        $rules = $this->versioning->findEffective($at);

        $results = [];
        foreach ($rules as $rule) {
            $results[] = $this->evaluateRule($rule, $project, $property);
        }

        usort($results, static function (QualificationResult $a, QualificationResult $b): int {
            if ($a->priority !== $b->priority) {
                return $a->priority <=> $b->priority;
            }
            return $a->diagnosticReference <=> $b->diagnosticReference;
        });

        return $results;
    }

    /**
     * Évalue une règle individuelle — utilisé par le simulateur back-office.
     */
    public function evaluateRule(
        QualificationRule $rule,
        Project $project,
        Property $property,
    ): QualificationResult {
        $conditions = $rule->conditions();

        // ── 1. Type de projet (hard constraint) ───────────────────────────
        if (!empty($conditions['project_types'])) {
            if (!in_array($project->type()->value, (array) $conditions['project_types'], true)) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
        }

        // ── 2. Type de bien (hard constraint) ─────────────────────────────
        if (!empty($conditions['property_types'])) {
            if (!in_array($property->type()->value, (array) $conditions['property_types'], true)) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
        }

        // ── 3. Année de construction ───────────────────────────────────────
        $yearBefore = isset($conditions['construction_year_before'])
            ? (int) $conditions['construction_year_before']
            : null;
        $yearFrom   = isset($conditions['construction_year_from'])
            ? (int) $conditions['construction_year_from']
            : null;

        if ($yearBefore !== null || $yearFrom !== null) {
            $year = $property->constructionYear();
            if ($year === null) {
                return $this->result($rule, RecommendationLevel::INSUFFICIENT_DATA);
            }
            if ($yearBefore !== null && $year >= $yearBefore) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
            if ($yearFrom !== null && $year < $yearFrom) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
        }

        // ── 4. Surface ────────────────────────────────────────────────────
        $surfaceMin = isset($conditions['surface_min']) ? (float) $conditions['surface_min'] : null;
        $surfaceMax = isset($conditions['surface_max']) ? (float) $conditions['surface_max'] : null;

        if ($surfaceMin !== null || $surfaceMax !== null) {
            $surface = $property->surface();
            if ($surface === null) {
                return $this->result($rule, RecommendationLevel::INSUFFICIENT_DATA);
            }
            $m2 = (float) (string) $surface;
            if ($surfaceMin !== null && $m2 < $surfaceMin) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
            if ($surfaceMax !== null && $m2 > $surfaceMax) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
        }

        // ── 5. Département (2 premiers chiffres du code postal) ───────────
        if (!empty($conditions['department_codes'])) {
            $postalCode = $property->address()->postalCode ?? '';
            $dept       = substr(preg_replace('/\D/', '', $postalCode), 0, 2);
            if (!in_array($dept, (array) $conditions['department_codes'], true)) {
                return $this->result($rule, RecommendationLevel::NOT_APPLICABLE);
            }
        }

        // ── Toutes conditions satisfaites → recommendation de la règle ────
        return $this->result($rule, $rule->recommendationLevel());
    }

    private function result(QualificationRule $rule, RecommendationLevel $override): QualificationResult
    {
        $diagnostic = $this->diagnostics->findOneByReference($rule->diagnosticReference());

        return new QualificationResult(
            diagnosticReference: $rule->diagnosticReference(),
            diagnosticName: $diagnostic?->name() ?? $rule->diagnosticReference(),
            recommendation: $override,
            priority: $rule->priority(),
            note: $override === $rule->recommendationLevel() ? $rule->resultNote() : null,
        );
    }
}
