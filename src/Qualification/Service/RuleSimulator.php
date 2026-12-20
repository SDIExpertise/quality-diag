<?php

declare(strict_types=1);

namespace App\Qualification\Service;

use App\Project\Entity\Project;
use App\Property\Entity\Property;
use App\Qualification\Dto\QualificationResult;
use App\Qualification\Entity\QualificationRule;
use App\Qualification\Rule\RuleEvaluator;

/**
 * Permet de tester une règle individuelle depuis le back-office (architecture 7.4).
 */
final class RuleSimulator
{
    public function __construct(
        private readonly RuleEvaluator $evaluator,
    ) {
    }

    public function simulate(
        QualificationRule $rule,
        Project $project,
        Property $property,
    ): QualificationResult {
        return $this->evaluator->evaluateRule($rule, $project, $property);
    }
}
