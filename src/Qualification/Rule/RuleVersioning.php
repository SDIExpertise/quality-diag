<?php

declare(strict_types=1);

namespace App\Qualification\Rule;

use App\Qualification\Entity\QualificationRule;
use App\Qualification\Repository\QualificationRuleRepository;

/**
 * Filtre les règles actives et effectives à une date donnée (architecture 7.3).
 */
final class RuleVersioning
{
    public function __construct(
        private readonly QualificationRuleRepository $rules,
    ) {
    }

    /**
     * @return list<QualificationRule>
     */
    public function findEffective(\DateTimeImmutable $at): array
    {
        return $this->rules->findActiveAt($at);
    }

    /**
     * Pour un diagnostic donné, retourne la règle prioritaire effective à $at.
     * Si plusieurs règles couvrent le même diagnostic, celle avec la priorité
     * la plus basse (numérique) est retournée en premier.
     *
     * @return list<QualificationRule>
     */
    public function findEffectiveForDiagnostic(string $diagnosticReference, \DateTimeImmutable $at): array
    {
        return array_values(
            array_filter(
                $this->rules->findByDiagnosticReference($diagnosticReference),
                static fn (QualificationRule $r) => $r->isActive() && $r->isEffectiveAt($at),
            )
        );
    }
}
