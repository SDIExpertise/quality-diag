<?php

declare(strict_types=1);

namespace App\Property\Component;

use App\Property\Enum\PropertyType;
use App\Property\Service\AddressSuggestion;
use App\Property\Service\GeocoderInterface;
use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveArg;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

/**
 * Formulaire « bien » de l'étape 1, avec autocomplétion d'adresse (PRD §4.2).
 *
 * Tous les champs portent un attribut `name` identique à ceux lus par
 * CheckoutWizardController : le composant se contente de pré-remplir,
 * la soumission reste un POST classique du <form> parent.
 * Les champs numériques sont des string pour tolérer la valeur vide.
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

    /** Vrai une fois qu'une suggestion a été choisie (masque la liste). */
    #[LiveProp(writable: true)]
    public bool $addressPicked = false;

    public function __construct(private readonly GeocoderInterface $geocoder)
    {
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
        $this->constructionYear = self::str($values['construction_year'] ?? '');
        $this->roomCount = self::str($values['room_count'] ?? '');
        $this->levelCount = self::str($values['level_count'] ?? '');
        $this->floor = self::str($values['floor'] ?? '');
        $this->hasCellar = (bool) ($values['has_cellar'] ?? false);
        $this->hasGarage = (bool) ($values['has_garage'] ?? false);
        $this->hasDependencies = (bool) ($values['has_dependencies'] ?? false);
        $this->occupation = self::str($values['occupation'] ?? '');
        $this->additionalInformation = self::str($values['additional_information'] ?? '');
        $this->addressPicked = '' !== $this->street;
    }

    /** Toute frappe dans la recherche relance les suggestions. */
    public function onQueryUpdated(): void
    {
        $this->addressPicked = false;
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
    ): void {
        $this->street = $street;
        $this->postalCode = $postalCode;
        $this->city = $city;
        $this->country = 'France';
        $this->addressQuery = sprintf('%s, %s %s', $street, $postalCode, $city);
        $this->addressPicked = true;
    }

    #[LiveAction]
    public function editAddress(): void
    {
        $this->addressPicked = false;
    }

    /** @return list<PropertyType> */
    public function getPropertyTypes(): array
    {
        return PropertyType::cases();
    }

    private static function str(mixed $value): string
    {
        return null === $value ? '' : trim((string) $value);
    }
}
