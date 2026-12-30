<?php

declare(strict_types=1);

namespace App\Zone\Service;

use App\Shared\Money\Money;
use App\Zone\Entity\TravelRule;
use App\Zone\Entity\ZoneCommune;
use App\Zone\Enum\AssignmentCriterion;
use App\Zone\Enum\ZoneStatus;
use App\Zone\Repository\TravelRuleRepository;
use App\Zone\Repository\ZoneConfigRepository;
use App\Zone\Repository\ZoneCommuneRepository;
use Doctrine\ORM\EntityManagerInterface;

final class ZoneCommuneService
{
    public function __construct(
        private readonly ZoneCommuneRepository $communeRepo,
        private readonly TravelRuleRepository $ruleRepo,
        private readonly ZoneConfigRepository $configRepo,
        private readonly EntityManagerInterface $em,
    ) {
    }

    public function resolveForPostalCode(string $postalCode): ?ZoneCommune
    {
        return $this->communeRepo->findByPostalCode(trim($postalCode));
    }

    /**
     * Recalcule zoneStatus et allowOnlineBooking pour toutes les communes
     * à partir des TravelRules actuelles. Appelé après chaque modification de règle.
     */
    public function recalculateAllStatuses(): void
    {
        $rules = $this->ruleRepo->findAllOrdered();
        $communes = $this->communeRepo->findAll();

        foreach ($communes as $commune) {
            // Respect de l'override manuel Hors zone (allowOnlineBooking = false sans forcedTechnicien)
            if ($commune->forcedTechnicien === null && $commune->zoneStatus === ZoneStatus::HorsZone) {
                // Recalcule quand même pour garder la cohérence avec les nouvelles règles
            }

            $minKm = $commune->minTechnicienKm();
            $rule = $minKm !== null ? $this->matchRule($rules, $minKm) : null;

            if ($rule === null) {
                $commune->zoneStatus = ZoneStatus::HorsZone;
                $commune->allowOnlineBooking = false;
            } elseif (!$rule->allowOnlineBooking) {
                $commune->zoneStatus = ZoneStatus::HorsZone;
                $commune->allowOnlineBooking = false;
            } elseif ((float) $rule->supplementEur > 0.0) {
                $commune->zoneStatus = ZoneStatus::Supplement;
                $commune->allowOnlineBooking = true;
            } else {
                $commune->zoneStatus = ZoneStatus::EnZone;
                $commune->allowOnlineBooking = true;
            }
        }

        $this->em->flush();
    }

    public function resolveAssignedTechnicien(ZoneCommune $zone, AssignmentCriterion $criterion): string
    {
        if ($zone->forcedTechnicien !== null) {
            return $zone->forcedTechnicien;
        }

        $candidates = match ($criterion) {
            AssignmentCriterion::PlusProchemKm => [
                'andre' => $zone->andreKm,
                'lucas' => $zone->lucasKm,
                'sebastien' => $zone->sebastienKm,
            ],
            AssignmentCriterion::PlusRapideMin => [
                'andre' => $zone->andreMin !== null ? (float) $zone->andreMin : null,
                'lucas' => $zone->lucasMin !== null ? (float) $zone->lucasMin : null,
                'sebastien' => $zone->sebastienMin !== null ? (float) $zone->sebastienMin : null,
            ],
        };

        $filtered = array_filter($candidates, static fn (?float $v) => $v !== null);
        if ($filtered === []) {
            return 'bureau_serris';
        }

        return (string) array_key_first(array_filter($filtered, static fn (float $v) => $v === min($filtered)));
    }

    public function resolveSupplementEur(ZoneCommune $zone): Money
    {
        $minKm = $zone->minTechnicienKm();
        if ($minKm === null) {
            return Money::of('0.00', 'EUR');
        }

        $rules = $this->ruleRepo->findAllOrdered();
        $rule = $this->matchRule($rules, $minKm);

        return Money::of($rule?->supplementEur ?? '0.00', 'EUR');
    }

    public function getConfig(): \App\Zone\Entity\ZoneConfig
    {
        return $this->configRepo->getConfig();
    }

    /** @param list<TravelRule> $rules */
    private function matchRule(array $rules, float $km): ?TravelRule
    {
        foreach ($rules as $rule) {
            if ($km >= $rule->minKm && ($rule->maxKm === null || $km < $rule->maxKm)) {
                return $rule;
            }
        }

        return null;
    }
}
