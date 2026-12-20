<?php

declare(strict_types=1);

namespace App\Checkout\Component;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Service\DiagnosticCatalog;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Service\PackageComparator;
use App\Package\Service\PackageRecommender;
use App\Pricing\Calculator\BundlePriceCalculator;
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
use App\Qualification\Service\CityZoneResolver;
use App\Shared\Address\Address;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Money;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveArg;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

/**
 * Étape 2 — Pack recommandé filtré par projet + type de bien, éditable (supprimer / réajouter)
 * avec tarification dynamique (grille Pack / Formule + prestations hors pack + code promo).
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

    /** @var array<string, QualificationResult>|null */
    private ?array $qualificationMap = null;

    private ?DiagnosticPackage $primaryPackage = null;
    private bool $primaryPackageResolved = false;

    public function __construct(
        private readonly DiagnosticCatalog $catalog,
        private readonly PackageRecommender $recommender,
        private readonly PackageComparator $comparator,
        private readonly PriceCalculator $prices,
        private readonly RuleEvaluator $ruleEvaluator,
        private readonly ClockInterface $clock,
        private readonly ?PromoCodeRepository $promoCodes = null,
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
        private readonly CityZoneResolver $cityZones = new CityZoneResolver(),
        private readonly ?DiagnosticPackageItemRepository $packageItems = null,
    ) {
    }

    /**
     * Pré-sélectionne automatiquement les diagnostics du pack recommandé si aucune sélection n'existe encore.
     *
     * @param list<string> $selectedDiagnosticIds
     * @param list<string> $selectedPackageIds
     */
    public function mount(
        string $projectType = 'other',
        string $propertyType = 'other',
        ?int $surface = null,
        ?string $postalCode = null,
        ?int $constructionYear = null,
        array $selectedDiagnosticIds = [],
        array $selectedPackageIds = [],
    ): void {
        $this->projectType = $projectType;
        $this->propertyType = $propertyType;
        $this->surface = $surface;
        $this->postalCode = $postalCode;
        $this->constructionYear = $constructionYear;
        $this->selectedDiagnosticIds = $selectedDiagnosticIds;
        $this->selectedPackageIds = $selectedPackageIds;

        if ([] === $this->selectedDiagnosticIds && [] === $this->selectedPackageIds) {
            $pack = $this->resolvePrimaryPackage();
            if (null !== $pack) {
                $this->selectedDiagnosticIds = $this->packDiagnosticIds($pack);
            }
        }
    }

    #[LiveAction]
    public function toggleDiagnostic(#[LiveArg] string $id): void
    {
        if (in_array($id, $this->selectedDiagnosticIds, true)) {
            $this->selectedDiagnosticIds = array_values(array_filter(
                $this->selectedDiagnosticIds,
                static fn (string $v): bool => $v !== $id,
            ));
        } else {
            $this->selectedDiagnosticIds[] = $id;
        }
    }

    #[LiveAction]
    public function resetPack(): void
    {
        $pack = $this->resolvePrimaryPackage();
        if (null !== $pack) {
            $this->selectedDiagnosticIds = $this->packDiagnosticIds($pack);
        }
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
     * Pack recommandé unique (filtré par projet + type de bien) avec détail éditable.
     *
     * @return array<string, mixed>|null
     */
    public function getPrimaryPack(): ?array
    {
        $pack = $this->resolvePrimaryPackage();
        if (null === $pack) {
            return null;
        }

        $qualif = $this->getQualificationMap();
        $byId = $this->catalogById();
        $items = [];
        $selectedCount = 0;

        foreach ($this->packageItems?->findByPackage($pack) ?? [] as $item) {
            $id = (string) $item->diagnosticId();
            $diag = $byId[$id] ?? null;
            if (null === $diag || !$this->isEligibleForPropertyAndZone($diag)) {
                continue;
            }
            $included = in_array($id, $this->selectedDiagnosticIds, true);
            if ($included) {
                ++$selectedCount;
            }
            $ref = $diag->reference();
            $items[] = [
                'id' => $id,
                'diagnostic' => $diag,
                'included' => $included,
                'recommendation' => $qualif[$ref]->recommendation ?? RecommendationLevel::POTENTIALLY_APPLICABLE,
            ];
        }

        $totalCount = count($items);
        $isComplete = $totalCount > 0 && $selectedCount === $totalCount;
        $dynamicPrice = $this->bundlePrices->standardBundleTotalTtc(
            $selectedCount,
            $this->surface,
            $this->constructionYear,
            $pack,
            $isComplete,
        );

        return [
            'package' => $pack,
            'id' => (string) $pack->id(),
            'items' => $items,
            'selectedCount' => $selectedCount,
            'totalCount' => $totalCount,
            'isComplete' => $isComplete,
            'price' => $dynamicPrice,
            'discountRate' => $this->bundlePrices->packDiscountRate($selectedCount),
            'travelOffered' => $this->bundlePrices->isTravelOffered($selectedCount),
        ];
    }

    /**
     * Prestations hors grille pack/formule (Assainissement, Audit Énergétique, État des lieux).
     *
     * @return list<array{id: string, diagnostic: Diagnostic, price: ?Money, onRequest: bool, selected: bool}>
     */
    public function getSpecialOptions(): array
    {
        $context = $this->context();
        $qualif = $this->getQualificationMap();
        $options = [];

        foreach ($this->catalog->listActive() as $diag) {
            if (!$this->bundlePrices->isExcludedFromBundle($diag)) {
                continue;
            }
            $ref = $diag->reference();
            $rec = $qualif[$ref]->recommendation ?? RecommendationLevel::POTENTIALLY_APPLICABLE;
            if (RecommendationLevel::NOT_APPLICABLE === $rec) {
                continue;
            }
            $id = (string) $diag->id();
            $price = $this->bundlePrices->specialOptionPriceTtc($ref, $this->resolvedPropertyType(), $this->surface);
            $onRequest = null === $price;

            $options[] = [
                'id' => $id,
                'diagnostic' => $diag,
                'price' => $price,
                'onRequest' => $onRequest,
                'selected' => in_array($id, $this->selectedDiagnosticIds, true),
            ];
        }

        return $options;
    }

    /**
     * Récapitulatif dynamique du panier (pack/formule + options hors pack - code promo).
     *
     * @return array{lines: list<array{label: string, amount: ?Money, kind: string}>, total: Money, discount: ?Money, hasOnRequest: bool, empty: bool}
     */
    public function getSummary(): array
    {
        $lines = [];
        $total = Money::of('0');
        $hasOnRequest = false;

        $primary = $this->getPrimaryPack();
        if (null !== $primary && $primary['selectedCount'] > 0) {
            $label = $primary['isComplete']
                ? $primary['package']->name()
                : sprintf('%s (%d/%d diagnostics)', $primary['package']->name(), $primary['selectedCount'], $primary['totalCount']);
            $lines[] = ['label' => $label, 'amount' => $primary['price'], 'kind' => 'package'];
            $total = $total->add($primary['price']);
        }

        foreach ($this->getSpecialOptions() as $opt) {
            if (!$opt['selected']) {
                continue;
            }
            if (null === $opt['price']) {
                $hasOnRequest = true;
                $lines[] = ['label' => $opt['diagnostic']->name(), 'amount' => null, 'kind' => 'unit'];
                continue;
            }
            $total = $total->add($opt['price']);
            $lines[] = ['label' => $opt['diagnostic']->name(), 'amount' => $opt['price'], 'kind' => 'unit'];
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
        $primary = $this->getPrimaryPack();
        if (null !== $primary && $primary['selectedCount'] > 0) {
            $total = $total->add($primary['price']);
        }
        foreach ($this->getSpecialOptions() as $opt) {
            if ($opt['selected'] && null !== $opt['price']) {
                $total = $total->add($opt['price']);
            }
        }

        return $total;
    }

    private function resolvePrimaryPackage(): ?DiagnosticPackage
    {
        if ($this->primaryPackageResolved) {
            return $this->primaryPackage;
        }
        $this->primaryPackageResolved = true;
        $eligible = $this->recommender->eligibleFor(
            $this->resolvedProjectType(),
            $this->clock->now(),
            $this->resolvedPropertyType(),
        );

        return $this->primaryPackage = $eligible[0] ?? null;
    }

    /** @return list<string> */
    private function packDiagnosticIds(DiagnosticPackage $pack): array
    {
        $byId = $this->catalogById();
        $ids = [];
        foreach ($this->packageItems?->findByPackage($pack) ?? [] as $item) {
            $id = (string) $item->diagnosticId();
            $diag = $byId[$id] ?? null;
            if (null !== $diag && $this->isEligibleForPropertyAndZone($diag)) {
                $ids[] = $id;
            }
        }

        return $ids;
    }

    /**
     * Règles métier par bien & zone géographique (alignées SDI prod) :
     * - Plomb (CREP) : uniquement avant 1949
     * - Amiante : uniquement avant 1997
     * - Électricité & Gaz : uniquement pour les biens de 15 ans et plus
     * - Termites : uniquement en zone couverte par arrêté préfectoral (`city_zones.json`)
     */
    private function isEligibleForPropertyAndZone(Diagnostic $diag): bool
    {
        $ref = strtoupper($diag->reference());

        if (str_starts_with($ref, 'PLOMB') && null !== $this->constructionYear && $this->constructionYear >= 1949) {
            return false;
        }
        if (str_starts_with($ref, 'AMIANTE') && null !== $this->constructionYear && $this->constructionYear >= 1997) {
            return false;
        }
        if (in_array($ref, ['ELECTRICITE', 'GAZ'], true) && null !== $this->constructionYear) {
            $currentYear = (int) $this->clock->now()->format('Y');
            if (($currentYear - $this->constructionYear) < 15) {
                return false;
            }
        }
        if ('TERMITES' === $ref && null !== $this->postalCode && '' !== trim($this->postalCode)) {
            return $this->cityZones->isTermitesZone($this->postalCode);
        }

        return true;
    }

    /** @return array<string, Diagnostic> */
    private function catalogById(): array
    {
        $map = [];
        foreach ($this->catalog->listActive() as $diag) {
            $map[(string) $diag->id()] = $diag;
        }

        return $map;
    }

    /** @return array<string, QualificationResult> */
    private function getQualificationMap(): array
    {
        if (null !== $this->qualificationMap) {
            return $this->qualificationMap;
        }

        $results = $this->ruleEvaluator->evaluateAll(
            new Project(type: $this->resolvedProjectType()),
            new Property(
                customer: null,
                address: new Address('1 Rue de la Paix', $this->postalCode ?? '00000', 'Ville', 'France'),
                type: $this->resolvedPropertyType(),
                surface: $this->surface,
                constructionYear: $this->constructionYear,
            ),
            $this->clock->now(),
        );

        $map = [];
        foreach ($results as $result) {
            $map[$result->diagnosticReference] = $result;
        }

        return $this->qualificationMap = $map;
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

    private function resolvedPropertyType(): PropertyType
    {
        return PropertyType::tryFrom($this->propertyType) ?? PropertyType::OTHER;
    }
}
