<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Autocomplétion d'adresses via l'API Adresse (BAN, data.gouv.fr) — gratuite, sans clé.
 * Toute erreur réseau/format dégrade silencieusement vers « aucune suggestion » :
 * l'utilisateur peut toujours saisir l'adresse à la main.
 */
final class ApiAdresseGeocoder implements GeocoderInterface
{
    private const string BASE_URL = 'https://api-adresse.data.gouv.fr';
    private const int MIN_QUERY_LENGTH = 3;
    private const int LIMIT = 5;

    public function __construct(private readonly HttpClientInterface $http)
    {
    }

    public function suggest(string $query): array
    {
        $query = trim($query);
        if (mb_strlen($query) < self::MIN_QUERY_LENGTH) {
            return [];
        }

        return $this->fetch('/search/', ['q' => $query, 'limit' => self::LIMIT, 'autocomplete' => 1]);
    }

    public function reverse(float $lat, float $lng): ?Address
    {
        $suggestions = $this->fetch('/reverse/', ['lat' => $lat, 'lon' => $lng, 'limit' => 1]);

        return $suggestions[0]->address ?? null;
    }

    /**
     * @param array<string, scalar> $params
     * @return list<AddressSuggestion>
     */
    private function fetch(string $path, array $params): array
    {
        try {
            $data = $this->http->request('GET', self::BASE_URL.$path, [
                'query' => $params,
                'timeout' => 3.0,
            ])->toArray();
        } catch (ExceptionInterface) {
            return [];
        }

        $suggestions = [];
        foreach ($data['features'] ?? [] as $feature) {
            $suggestion = $this->toSuggestion($feature);
            if (null !== $suggestion) {
                $suggestions[] = $suggestion;
            }
        }

        return $suggestions;
    }

    /**
     * @param array<string, mixed> $feature
     */
    private function toSuggestion(array $feature): ?AddressSuggestion
    {
        $props = $feature['properties'] ?? [];
        $coords = $feature['geometry']['coordinates'] ?? null;

        $street = trim((string) ($props['name'] ?? ''));
        $postalCode = trim((string) ($props['postcode'] ?? ''));
        $city = trim((string) ($props['city'] ?? ''));
        if ('' === $street || '' === $postalCode || '' === $city || !is_array($coords) || 2 !== count($coords)) {
            return null;
        }

        $banId = trim((string) ($props['id'] ?? ''));
        $cityCode = trim((string) ($props['citycode'] ?? ''));

        return new AddressSuggestion(
            label: (string) ($props['label'] ?? sprintf('%s, %s %s', $street, $postalCode, $city)),
            address: new Address($street, $postalCode, $city, 'France'),
            lat: (float) $coords[1],
            lng: (float) $coords[0],
            banId: '' !== $banId ? $banId : null,
            cityCode: '' !== $cityCode ? $cityCode : null,
        );
    }
}
