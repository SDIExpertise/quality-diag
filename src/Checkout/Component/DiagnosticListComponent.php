<?php

declare(strict_types=1);

namespace App\Checkout\Component;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Service\DiagnosticCatalog;
use App\Package\Dto\PackageComparison;
use App\Package\Service\PackageComparator;
use App\Package\Service\PackageRecommender;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PromoCodeRepository;
use App\Project\Entity\Project;
use App\Project\Enum\ProjectType;
use App\Property\Entity\Property;
use App\Property\Enum\PropertyType;
use App\Qualification\Dto\QualificationResult;
use App\Qualification\Enum\RecommendationLevel;
use App\Qualification\Rule\RuleEvaluator;
use App\Shared\Address\Address;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Money;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

/**
 * Étape 2 — catalogue interactif : liste des diagnostics + packs recommandés,
 * récapitulatif et prix recalculés côté serveur à chaque (dé)sélection.
 *
 * Les cases cochées portent name="diagnostic_ids[]" / "package_ids[]" : la
 * soumission reste le POST du <form> parent (DiagnosticsStepInput).
 * Le prix affiché est une estimation ; le panier réel est reconstruit à la soumission.
 */
#[AsLiveComponent('DiagnosticList')]
final class DiagnosticListComponent
{
    use DefaultActionTrait;

    #[LiveProp]
    public string $projectType = 'other';

    #[LiveProp]
    public string $propertyType = 'other';

    #[LiveProp]
    public ?int $surface = null;

    #[LiveProp]
    public ?string $postalCode = null;

    #[LiveProp]
    public ?int $constructionYear = null;

    /** @var list<string> */
    #[LiveProp(writable: true)]
    public array $selectedDiagnosticIds = [];

    /** @var list<string> */
    #[LiveProp(writable: true)]
    public array $selectedPackageIds = [];

    #[LiveProp(writable: true)]
    public string $promoCodeInput = '';

    #[LiveProp(writable: true)]
    public string $appliedPromoCode = '';

    #[LiveProp(writable: true)]
    public string $promoMessage = '';

    #[LiveProp(writable: true)]
    public bool $promoError = false;

    /** @var list<array<string, mixed>>|null */
    private ?array $diagnosticCards = null;

    /** @var list<array<string, mixed>>|null */
    private ?array $packCards = null;

    /** @var array<string, QualificationResult>|null keyed by diagnosticReference */
    private ?array $qualificationMap = null;

    public function __construct(
        private readonly DiagnosticCatalog $catalog,
        private readonly PackageRecommender $recommender,
        private readonly PackageComparator $comparator,
        private readonly PriceCalculator $prices,
        private readonly RuleEvaluator $ruleEvaluator,
        private readonly ClockInterface $clock,
        private readonly ?PromoCodeRepository $promoCodes = null,
    ) {
    }

    #[LiveAction]
    public function applyPromoCode(): void
    {
        $code = strtoupper(trim($this->promoCodeInput));
        if ('' === $code || null === $this->promoCodes) {
            $this->promoError = true;
            $this->promoMessage = 'Veuillez saisir un code promo.';
            return;
        }

        $promo = $this->promoCodes->findOneByCode($code);
        $rawTotal = $this->computeRawSelectionTotal();

        if (null === $promo || !$promo->isUsableAt($this->clock->now(), $rawTotal)) {
            $this->appliedPromoCode = '';
            $this->promoError = true;
            $this->promoMessage = sprintf('Le code « %s » est invalide ou ne s’applique pas à cette commande.', $code);
            return;
        }

        $this->appliedPromoCode = $promo->code();
        $this->promoCodeInput = $promo->code();
        $this->promoError = false;
        $this->promoMessage = sprintf('Code %s appliqué : %s', $promo->code(), $promo->label());
    }

    #[LiveAction]
    public function removePromoCode(): void
    {
        $this->appliedPromoCode = '';
        $this->promoCodeInput = '';
        $this->promoMessage = '';
        $this->promoError = false;
    }

    /**
     * Cartes diagnostics : prix unitaire, sélection, couverture par un pack, recommandation.
     *
     * Triées : applicable → potentially_applicable → insufficient_data → not_applicable.
     *
     * @return list<array{diagnostic: Diagnostic, price: ?Money, onRequest: bool, selected: bool, covered: bool, recommendation: RecommendationLevel}>
     */
    public function getDiagnosticCards(): array
    {
        if (null !== $this->diagnosticCards) {
            return $this->diagnosticCards;
        }

        $covered     = $this->coveredDiagnosticIds();
        $context     = $this->context();
        $qualif      = $this->getQualificationMap();
        $cards       = [];

        foreach ($this->catalog->listActive() as $diagnostic) {
            $id    = (string) $diagnostic->id();
            $ref   = $diagnostic->reference();
            $quote = $this->prices->calculate($diagnostic, $context);
            $onRequest = PriceStatus::PENDING_REVIEW === $quote->status;

            $recommendation = isset($qualif[$ref])
                ? $qualif[$ref]->recommendation
                : RecommendationLevel::POTENTIALLY_APPLICABLE;

            $cards[] = [
                'diagnostic'     => $diagnostic,
                'price'          => $onRequest ? null : $quote->totalTtc,
                'onRequest'      => $onRequest,
                'selected'       => in_array($id, $this->selectedDiagnosticIds, true),
                'covered'        => isset($covered[$id]),
                'recommendation' => $recommendation,
            ];
        }

        // Tri : applicable → potentially_applicable → insufficient_data → not_applicable
        $order = [
            RecommendationLevel::APPLICABLE->value             => 0,
            RecommendationLevel::POTENTIALLY_APPLICABLE->value => 1,
            RecommendationLevel::NEEDS_HUMAN_REVIEW->value     => 2,
            RecommendationLevel::INSUFFICIENT_DATA->value      => 3,
            RecommendationLevel::NOT_APPLICABLE->value         => 4,
        ];
        usort($cards, static function (array $a, array $b) use ($order): int {
            return ($order[$a['recommendation']->value] ?? 5) <=> ($order[$b['recommendation']->value] ?? 5);
        });

        return $this->diagnosticCards = $cards;
    }

    /**
     * @return list<array{package: \App\Package\Entity\DiagnosticPackage, comparison: PackageComparison, selected: bool}>
     */
    public function getPackCards(): array
    {
        if (null !== $this->packCards) {
            return $this->packCards;
        }

        $context = $this->context();
        $cards = [];
        foreach ($this->recommender->eligibleFor($this->resolvedProjectType(), $this->clock->now()) as $package) {
            $cards[] = [
                'package' => $package,
                'comparison' => $this->comparator->compare($package, $context),
                'selected' => in_array((string) $package->id(), $this->selectedPackageIds, true),
            ];
        }

        return $this->packCards = $cards;
    }

    /**
     * Récapitulatif estimé : packs sélectionnés + diagnostics à l'unité non couverts.
     *
     * @return array{lines: list<array{label: string, amount: ?Money, kind: string}>, total: Money, hasOnRequest: bool, empty: bool}
     */
    public function getSummary(): array
    {
        $total = Money::of('0');
        $lines = [];
        $hasOnRequest = false;

        foreach ($this->getPackCards() as $card) {
            if (!$card['selected']) {
                continue;
            }
            $amount = $card['comparison']->packageTotal;
            $total = $total->add($amount);
            $lines[] = ['label' => $card['package']->name(), 'amount' => $amount, 'kind' => 'package'];
        }

        foreach ($this->getDiagnosticCards() as $card) {
            if (!$card['selected'] || $card['covered']) {
                continue;
            }
            if (null === $card['price']) {
                $hasOnRequest = true;
                $lines[] = ['label' => $card['diagnostic']->name(), 'amount' => null, 'kind' => 'unit'];
                continue;
            }
            $total = $total->add($card['price']);
            $lines[] = ['label' => $card['diagnostic']->name(), 'amount' => $card['price'], 'kind' => 'unit'];
        }

        $discount = Money::of('0');
        if ('' !== $this->appliedPromoCode && null !== $this->promoCodes) {
            $promo = $this->promoCodes->findOneByCode($this->appliedPromoCode);
            if (null !== $promo && $promo->isUsableAt($this->clock->now(), $total)) {
                $discount = $promo->computeDiscount($total);
                $total = $total->sub($discount);
            }
        }

        return [
            'lines' => $lines,
            'total' => $total,
            'discount' => bccomp($discount->amount, '0', 2) > 0 ? $discount : null,
            'hasOnRequest' => $hasOnRequest,
            'empty' => [] === $lines,
        ];
    }

    private function computeRawSelectionTotal(): Money
    {
        $total = Money::of('0');
        foreach ($this->getPackCards() as $card) {
            if ($card['selected']) {
                $total = $total->add($card['comparison']->packTotal);
            }
        }
        foreach ($this->getDiagnosticCards() as $card) {
            if ($card['selected'] && !$card['covered'] && null !== $card['price']) {
                $total = $total->add($card['price']);
            }
        }

        return $total;
    }

    /** @return array<string, true> */
    private function coveredDiagnosticIds(): array
    {
        $covered = [];
        foreach ($this->getPackCards() as $card) {
            if (!$card['selected']) {
                continue;
            }
            foreach ($card['comparison']->lines as $line) {
                $covered[(string) $line->diagnostic->id()] = true;
            }
        }

        return $covered;
    }

    /**
     * @return array<string, QualificationResult> keyed by diagnosticReference
     */
    private function getQualificationMap(): array
    {
        if (null !== $this->qualificationMap) {
            return $this->qualificationMap;
        }

        $results = $this->ruleEvaluator->evaluateAll(
            $this->buildProject(),
            $this->buildProperty(),
            $this->clock->now(),
        );

        $map = [];
        foreach ($results as $result) {
            $map[$result->diagnosticReference] = $result;
        }

        return $this->qualificationMap = $map;
    }

    private function buildProject(): Project
    {
        return new Project(type: $this->resolvedProjectType());
    }

    private function buildProperty(): Property
    {
        $postalCode = $this->postalCode ?? '00000';
        return new Property(
            customer: null,
            address: new Address('1 Rue de la Paix', $postalCode, 'Ville', 'France'),
            type: PropertyType::tryFrom($this->propertyType) ?? PropertyType::OTHER,
            surface: $this->surface,
            constructionYear: $this->constructionYear,
        );
    }

    private function context(): PricingContext
    {
        return new PricingContext(
            at: $this->clock->now(),
            surface: $this->surface,
            postalCode: $this->postalCode,
        );
    }

    private function resolvedProjectType(): ProjectType
    {
        return ProjectType::tryFrom($this->projectType) ?? ProjectType::OTHER;
    }
}
