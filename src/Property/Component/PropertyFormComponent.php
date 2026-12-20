<?php

declare(strict_types=1);

namespace App\Property\Component;

use App\Property\Dto\PropertyEnrichmentResult;
use App\Property\Enum\ConstructionPeriod;
use App\Property\Enum\PropertyType;
use App\Property\Service\AddressSuggestion;
use App\Property\Service\GeocoderInterface;
use App\Property\Service\PropertyEnricherInterface;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveArg;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

/**
 * Formulaire progressif « bien » de l'étape 1 :
 * 1. Normalisation d'adresse via BAN (GeocoderInterface)
 * 2. Enrichissement automatique ADEME DPE + fallback RNB (PropertyEnricherInterface)
 * 3. Gestion multi-lots (copropriété) & édition inline (icônes crayon).
 */
#[AsLiveComponent('PropertyForm')]
final class PropertyFormComponent
{
    use DefaultActionTrait;

    #[LiveProp(writable: true, onUpdated: 'onQueryUpdated')]
    public string $addressQuery = '';

    #[LiveProp(writable: true)]
    public string $street = '';

    #[LiveProp(writable: true)]
    public string $complement = '';

    #[LiveProp(writable: true)]
    public string $postalCode = '';

    #[LiveProp(writable: true)]
    public string $city = '';

    #[LiveProp(writable: true)]
    public string $country = 'France';

    #[LiveProp(writable: true)]
    public string $banId = '';

    #[LiveProp(writable: true)]
    public string $propertyType = '';

    #[LiveProp(writable: true)]
    public string $surface = '';

    #[LiveProp(writable: true)]
    public string $constructionYear = '';

    #[LiveProp(writable: true)]
    public string $roomCount = '';

    #[LiveProp(writable: true)]
    public string $levelCount = '';

    #[LiveProp(writable: true)]
    public string $floor = '';

    #[LiveProp(writable: true)]
    public bool $hasCellar = false;

    #[LiveProp(writable: true)]
    public bool $hasGarage = false;

    #[LiveProp(writable: true)]
    public bool $hasDependencies = false;

    #[LiveProp(writable: true)]
    public string $occupation = '';

    #[LiveProp(writable: true)]
    public string $additionalInformation = '';

    #[LiveProp(writable: true)]
    public bool $addressPicked = false;

    #[LiveProp(writable: true)]
    public bool $manualAddress = false;

    #[LiveProp(writable: true)]
    public string $enrichmentStatus = '';

    #[LiveProp(writable: true)]
    public string $sourceNotice = '';

    /** @var list<array<string, mixed>> */
    #[LiveProp(writable: true)]
    public array $candidates = [];

    #[LiveProp(writable: true)]
    public ?int $selectedCandidateIndex = null;

    #[LiveProp(writable: true)]
    public bool $manualMode = false;

    /** Champ actuellement ouvert en édition inline via icône crayon ('type'|'surface'|'year'|null). */
    #[LiveProp(writable: true)]
    public ?string $editingField = null;

    public function __construct(
        private readonly GeocoderInterface $geocoder,
        private readonly PropertyEnricherInterface $enricher = new \App\Property\Service\NullPropertyEnricher(),
    ) {
    }

    /**
     * @param array<string, mixed> $values valeurs du formulaire (clés snake_case du POST)
     */
    public function mount(array $values = []): void
    {
        $this->street = self::str($values['street'] ?? '');
        $this->complement = self::str($values['complement'] ?? '');
        $this->postalCode = self::str($values['postal_code'] ?? '');
        $this->city = self::str($values['city'] ?? '');
        $this->country = self::str($values['country'] ?? '') ?: 'France';
        $this->propertyType = self::str($values['property_type'] ?? '');
        $this->surface = self::str($values['surface'] ?? '');
        $rawYear = self::str($values['construction_year'] ?? '');
        $this->constructionYear = ctype_digit($rawYear)
            ? (string) ConstructionPeriod::fromYear((int) $rawYear)->representativeYear()
            : '';
        $this->roomCount = self::str($values['room_count'] ?? '');
        $this->levelCount = self::str($values['level_count'] ?? '');
        $this->floor = self::str($values['floor'] ?? '');
        $this->hasCellar = (bool) ($values['has_cellar'] ?? false);
        $this->hasGarage = (bool) ($values['has_garage'] ?? false);
        $this->hasDependencies = (bool) ($values['has_dependencies'] ?? false);
        $this->occupation = self::str($values['occupation'] ?? '');
        $this->additionalInformation = self::str($values['additional_information'] ?? '');

        if ('' !== $this->street) {
            $this->addressQuery = trim(sprintf('%s, %s %s', $this->street, $this->postalCode, $this->city), ', ');
            $this->addressPicked = true;
            $this->manualMode = true;
        } elseif ('' !== $this->city) {
            $this->addressQuery = $this->city;
        }
    }

    public function onQueryUpdated(): void
    {
        $this->addressPicked = false;
        $this->enrichmentStatus = '';
        $this->candidates = [];
        $this->selectedCandidateIndex = null;
        $this->sourceNotice = '';
    }

    /** @return list<AddressSuggestion> */
    public function getSuggestions(): array
    {
        if ($this->addressPicked) {
            return [];
        }

        return $this->geocoder->suggest($this->addressQuery);
    }

    #[LiveAction]
    public function pickAddress(
        #[LiveArg] string $street,
        #[LiveArg] string $postalCode,
        #[LiveArg] string $city,
        #[LiveArg] string $banId = '',
        #[LiveArg] float $lat = 0.0,
        #[LiveArg] float $lng = 0.0,
    ): void {
        $this->street = $street;
        $this->postalCode = $postalCode;
        $this->city = $city;
        $this->country = 'France';
        $this->banId = $banId;
        $this->addressQuery = sprintf('%s, %s %s', $street, $postalCode, $city);
        $this->addressPicked = true;
        $this->manualAddress = false;
        $this->editingField = null;
        $this->selectedCandidateIndex = null;
        $this->manualMode = false;

        $result = $this->enricher->enrich(
            $street,
            $postalCode,
            $city,
            '' !== $banId ? $banId : null,
            0.0 !== $lat ? $lat : null,
            0.0 !== $lng ? $lng : null,
        );

        $this->enrichmentStatus = $result->status;
        $this->sourceNotice = $result->sourceNotice ?? '';
        $this->candidates = array_map(static fn ($c) => $c->toArray(), $result->candidates);

        if (PropertyEnrichmentResult::STATUS_SINGLE === $result->status && isset($this->candidates[0])) {
            $this->applyCandidate(0);
        } elseif (PropertyEnrichmentResult::STATUS_MULTIPLE !== $result->status) {
            $this->manualMode = true;
        }
    }

    #[LiveAction]
    public function selectCandidate(#[LiveArg] int $index): void
    {
        if (!isset($this->candidates[$index])) {
            return;
        }
        $this->applyCandidate($index);
        $this->manualMode = false;
    }

    #[LiveAction]
    public function switchToManual(): void
    {
        $this->manualMode = true;
        $this->selectedCandidateIndex = null;
        $this->editingField = null;
    }

    #[LiveAction]
    public function showCandidates(): void
    {
        $this->manualMode = false;
        $this->selectedCandidateIndex = null;
        $this->editingField = null;
    }

    #[LiveAction]
    public function toggleEdit(#[LiveArg] string $field): void
    {
        $this->editingField = $this->editingField === $field ? null : $field;
    }

    #[LiveAction]
    public function editAddress(): void
    {
        $this->addressPicked = false;
        $this->manualAddress = false;
    }

    #[LiveAction]
    public function enableManualAddress(): void
    {
        $this->manualAddress = true;
        $this->addressPicked = false;
        $this->manualMode = true;
    }

    public function getPropertyTypeLabel(): string
    {
        $enum = PropertyType::tryFrom($this->propertyType);

        return $enum?->label() ?? '';
    }

    public function isReadyForDetails(): bool
    {
        return $this->addressPicked || $this->manualAddress;
    }

    public function isAwaitingLotSelection(): bool
    {
        return PropertyEnrichmentResult::STATUS_MULTIPLE === $this->enrichmentStatus
            && null === $this->selectedCandidateIndex
            && !$this->manualMode;
    }

    /** @return list<PropertyType> */
    public function getPropertyTypes(): array
    {
        return PropertyType::cases();
    }

    /** @return list<array{value: string, label: string, year: string}> */
    public function getConstructionPeriods(): array
    {
        $items = [];
        foreach (ConstructionPeriod::cases() as $period) {
            $items[] = [
                'value' => $period->value,
                'label' => $period->label(),
                'year' => (string) $period->representativeYear(),
            ];
        }

        return $items;
    }

    public function getSelectedConstructionPeriod(): ?string
    {
        if ('' === $this->constructionYear || !ctype_digit($this->constructionYear)) {
            return null;
        }

        return ConstructionPeriod::fromYear((int) $this->constructionYear)->value;
    }

    private function applyCandidate(int $index): void
    {
        $c = $this->candidates[$index];
        $this->selectedCandidateIndex = $index;
        if (isset($c['propertyType']) && is_string($c['propertyType'])) {
            $this->propertyType = $c['propertyType'];
        }
        if (isset($c['surface']) && is_int($c['surface'])) {
            $this->surface = (string) $c['surface'];
        }
        if (isset($c['constructionYear']) && is_int($c['constructionYear'])) {
            $this->constructionYear = (string) ConstructionPeriod::fromYear($c['constructionYear'])->representativeYear();
        }
        if (isset($c['floor']) && is_int($c['floor'])) {
            $this->floor = (string) $c['floor'];
        }
        if (isset($c['complement']) && is_string($c['complement'])) {
            $this->complement = $c['complement'];
        }
    }

    private static function str(mixed $value): string
    {
        if (null === $value || is_bool($value)) {
            return '';
        }

        return (string) $value;
    }
}
