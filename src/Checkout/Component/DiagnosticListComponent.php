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
use App\Pricing\Calculator\LiveQuoteBreakdown;
use App\Pricing\Calculator\LiveQuoteCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PromoCodeRepository;
use App\Project\Entity\Project;
use App\Project\Enum\ProjectType;
use App\Property\Entity\Property;
use App\Property\Enum\ConstructionPeriod;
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
 * Étape 2 — « Vos diagnostics obligatoires » (modèle SDI prod) :
 * - Liste unifiée cochable (prix unitaire affiché, description dépliable)
 * - Assainissement pré-coché avec mention « (Hors pack) » si la commune est en zone Assainissement ;
 *   grisé lorsqu'on le décoche
 * - Récapitulatif sticky avec calcul en direct (Sous-total, Offre Pack 10/15/20 %, Frais déplacement 60 €
 *   offerts dès 4 diagnostics, Code promo, Total à payer).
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
    public ?string $city = null;

    #[LiveProp]
    public ?string $street = null;

    #[LiveProp]
    public ?int $constructionYear = null;

    #[LiveProp]
    public string $editPropertyUrl = '';

    #[LiveProp(writable: true)]
    public bool $hasAnnexes = false;

    #[LiveProp(writable: true)]
    public bool $isCopropriete = false;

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
        private readonly LiveQuoteCalculator $liveQuote = new LiveQuoteCalculator(),
    ) {
    }

    /**
     * Pré-sélectionne automatiquement les diagnostics obligatoires (y compris Assainissement si zone)
     * lorsqu'aucune sélection n'existe encore.
     *
     * @param list<string> $selectedDiagnosticIds
     * @param list<string> $selectedPackageIds
     */
    public function mount(
        string $projectType = 'other',
        string $propertyType = 'other',
        ?int $surface = null,
        ?string $postalCode = null,
        ?string $city = null,
        ?string $street = null,
        ?int $constructionYear = null,
        string $editPropertyUrl = '',
        array $selectedDiagnosticIds = [],
        array $selectedPackageIds = [],
        string $promoCode = '',
    ): void {
        $this->projectType = $projectType;
        $this->propertyType = $propertyType;
        $this->surface = $surface;
        $this->postalCode = $postalCode;
        $this->city = $city;
        $this->street = $street;
        $this->constructionYear = $constructionYear;
        $this->editPropertyUrl = $editPropertyUrl;
        $this->isCopropriete = PropertyType::APARTMENT->value === $propertyType;
        $this->selectedDiagnosticIds = $selectedDiagnosticIds;
        $this->selectedPackageIds = $selectedPackageIds;

        if ([] === $this->selectedDiagnosticIds && [] === $this->selectedPackageIds) {
            $this->selectedDiagnosticIds = $this->defaultMandatoryIds();
        }

        if ('' !== $promoCode && '' === $this->appliedPromoCode && null !== $this->promoCodes) {
            $promo = $this->promoCodes->findOneByCode(strtoupper($promoCode));
            if (null !== $promo && $promo->isUsableAt($this->clock->now(), 0)) {
                $this->appliedPromoCode = $promo->code();
                $this->promoCodeInput = $promo->code();
                $this->promoMessage = sprintf('Code « %s » appliqué — %s', $promo->code(), $promo->label());
                $this->promoError = false;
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
    public function resetSelection(): void
    {
        $this->selectedDiagnosticIds = $this->defaultMandatoryIds();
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
        $rawTotal = $this->computeBreakdownWithoutPromo()->total;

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

    public function getPrimaryPackageId(): ?string
    {
        $pack = $this->resolvePrimaryPackage();

        return null !== $pack ? (string) $pack->id() : null;
    }

    /**
     * Liste unifiée « Vos diagnostics obligatoires » (incluant Assainissement hors pack si zone).
     *
     * @return list<array{id: string, diagnostic: Diagnostic, price: ?Money, inPack: bool, checked: bool, onRequest: bool}>
     */
    public function getMandatoryItems(): array
    {
        $byId = $this->catalogById();
        $items = [];
        $seenIds = [];

        $pack = $this->resolvePrimaryPackage();
        if (null !== $pack) {
            foreach ($this->packageItems?->findByPackage($pack) ?? [] as $pkgItem) {
                $id = (string) $pkgItem->diagnosticId();
                $diag = $byId[$id] ?? null;
                if (null === $diag || !$this->isEligibleForPropertyAndZone($diag)) {
                    continue;
                }
                $seenIds[$id] = true;
                $items[] = $this->buildItemRow($diag, inPack: !$this->bundlePrices->isExcludedFromBundle($diag));
            }
        }

        // Règle métier zone Assainissement : ajouté directement dans la liste principale (Hors pack)
        if ($this->isAssainissementMandatory()) {
            $ass = $this->findCatalogByReference('ASSAINISSEMENT');
            if (null !== $ass) {
                $assId = (string) $ass->id();
                if (!isset($seenIds[$assId])) {
                    $seenIds[$assId] = true;
                    $items[] = $this->buildItemRow($ass, inPack: false);
                }
            }
        }

        return $items;
    }

    /**
     * Prestations complémentaires facultatives (Audit Énergétique, État des lieux,
     * ou Assainissement si la commune n'est pas en zone obligatoire).
     *
     * @return list<array{id: string, diagnostic: Diagnostic, price: ?Money, inPack: bool, checked: bool, onRequest: bool}>
     */
    public function getOptionalExtras(): array
    {
        $mandatoryIds = [];
        foreach ($this->getMandatoryItems() as $row) {
            $mandatoryIds[$row['id']] = true;
        }

        $qualif = $this->getQualificationMap();
        $extras = [];

        foreach ($this->catalog->listActive() as $diag) {
            $id = (string) $diag->id();
            if (isset($mandatoryIds[$id])) {
                continue;
            }
            if (!$this->bundlePrices->isExcludedFromBundle($diag)) {
                continue;
            }
            $ref = $diag->reference();
            $rec = $qualif[$ref]->recommendation ?? RecommendationLevel::POTENTIALLY_APPLICABLE;
            if (RecommendationLevel::NOT_APPLICABLE === $rec) {
                continue;
            }

            $extras[] = $this->buildItemRow($diag, inPack: false);
        }

        return $extras;
    }

    /**
     * Calcul temps réel complet du devis (modèle SDI prod).
     */
    public function getQuoteBreakdown(): LiveQuoteBreakdown
    {
        $promo = null;
        if ('' !== $this->appliedPromoCode && null !== $this->promoCodes) {
            $promo = $this->promoCodes->findOneByCode($this->appliedPromoCode);
        }

        return $this->liveQuote->calculate(
            $this->selectedItemsForCalculation(),
            $promo,
            $this->clock->now(),
            null,
            $this->surface,
            $this->resolvedPropertyType(),
        );
    }

    public function getProjectTypeLabel(): string
    {
        return $this->resolvedProjectType()->label();
    }

    public function getPropertyTypeLabel(): string
    {
        return $this->resolvedPropertyType()->label();
    }

    public function getConstructionPeriodLabel(): string
    {
        if (null === $this->constructionYear) {
            return '';
        }

        return ConstructionPeriod::fromYear($this->constructionYear)->longLabel();
    }

    private function computeBreakdownWithoutPromo(): LiveQuoteBreakdown
    {
        return $this->liveQuote->calculate($this->selectedItemsForCalculation(), null, null, null, $this->surface, $this->resolvedPropertyType());
    }

    /** @return list<array{price: ?Money, inPack: bool}> */
    private function selectedItemsForCalculation(): array
    {
        $selected = [];
        foreach (array_merge($this->getMandatoryItems(), $this->getOptionalExtras()) as $row) {
            if ($row['checked']) {
                $selected[] = ['price' => $row['price'], 'inPack' => $row['inPack']];
            }
        }

        return $selected;
    }

    /**
     * @return array{id: string, diagnostic: Diagnostic, price: ?Money, inPack: bool, checked: bool, onRequest: bool}
     */
    private function buildItemRow(Diagnostic $diag, bool $inPack): array
    {
        $id = (string) $diag->id();
        $checked = in_array($id, $this->selectedDiagnosticIds, true);
        $price = $this->resolveDiagnosticPrice($diag);

        if ($checked && $inPack && 1 === count($this->selectedDiagnosticIds)) {
            $price = $this->bundlePrices->standardBundleTotalTtc(1, $this->surface, $this->resolvedPropertyType());
        }

        return [
            'id' => $id,
            'diagnostic' => $diag,
            'price' => $price,
            'inPack' => $inPack,
            'checked' => $checked,
            'onRequest' => null === $price,
        ];
    }

    private function resolveDiagnosticPrice(Diagnostic $diag): ?Money
    {
        if ($this->bundlePrices->isExcludedFromBundle($diag)) {
            return $this->bundlePrices->specialOptionPriceTtc(
                $diag->reference(),
                $this->resolvedPropertyType(),
                $this->surface,
            );
        }

        $quote = $this->prices->calculate($diag, $this->context());
        if (PriceStatus::PENDING_REVIEW === $quote->status) {
            return null;
        }

        // Les grilles seedées (Version0018) contiennent directement les tarifs unitaires TTC SDI prod
        return $quote->subtotalHt;
    }

    /** @return list<string> */
    private function defaultMandatoryIds(): array
    {
        $ids = [];
        $byId = $this->catalogById();
        $pack = $this->resolvePrimaryPackage();
        if (null !== $pack) {
            foreach ($this->packageItems?->findByPackage($pack) ?? [] as $item) {
                $id = (string) $item->diagnosticId();
                $diag = $byId[$id] ?? null;
                if (null !== $diag && $this->isEligibleForPropertyAndZone($diag)) {
                    $ids[] = $id;
                }
            }
        }

        if ($this->isAssainissementMandatory()) {
            $ass = $this->findCatalogByReference('ASSAINISSEMENT');
            if (null !== $ass) {
                $assId = (string) $ass->id();
                if (!in_array($assId, $ids, true)) {
                    $ids[] = $assId;
                }
            }
        }

        return $ids;
    }

    private function isAssainissementMandatory(): bool
    {
        if (ProjectType::SALE !== $this->resolvedProjectType()) {
            return false;
        }
        if (null === $this->postalCode || '' === trim($this->postalCode)) {
            return false;
        }

        return $this->cityZones->isAssainissementZone($this->postalCode);
    }

    private function findCatalogByReference(string $reference): ?Diagnostic
    {
        $upper = strtoupper($reference);
        foreach ($this->catalog->listActive() as $diag) {
            if (strtoupper($diag->reference()) === $upper) {
                return $diag;
            }
        }

        return null;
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

    /**
     * Règles métier par bien & zone géographique (alignées SDI prod) :
     * - Plomb (CREP) : uniquement avant 1949
     * - Amiante : uniquement avant 1997
     * - Électricité & Gaz : uniquement pour les biens de 15 ans et plus
     * - Termites : uniquement en zone couverte par arrêté préfectoral (`city_zones.json`)
     * - Loi Carrez : exclue pour les maisons hors copropriété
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
        if ('LOI-CARREZ' === $ref && !$this->isCopropriete && PropertyType::HOUSE === $this->resolvedPropertyType()) {
            return false;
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
                address: new Address('1 Rue de la Paix', $this->postalCode ?? '00000', $this->city ?? 'Ville', 'France'),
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
