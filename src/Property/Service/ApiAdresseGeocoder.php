<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;
use App\Zone\Repository\ZoneCommuneRepository;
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
    private const int FETCH_LIMIT = 15;

    /** Départements d'intervention (Île-de-France). */
    public const array ALLOWED_DEPARTMENTS = ['75', '77', '78', '91', '92', '93', '94', '95'];

    public function __construct(
        private readonly HttpClientInterface $http,
        private readonly ZoneCommuneRepository $zoneCommuneRepo,
    ) {
    }

    public static function isAllowedPostalCode(string $postalCode): bool
    {
        $cp = trim($postalCode);
        if (strlen($cp) < 2) {
            return false;
        }

        return in_array(substr($cp, 0, 2), self::ALLOWED_DEPARTMENTS, true);
    }

    public function suggest(string $query): array
    {
        $query = trim($query);
        if (mb_strlen($query) < self::MIN_QUERY_LENGTH) {
            return [];
        }

        $all = $this->fetch('/search/', ['q' => $query, 'limit' => self::FETCH_LIMIT, 'autocomplete' => 1]);
        $inZone = array_values(array_filter(
            $all,
            fn (AddressSuggestion $s): bool => $this->zoneCommuneRepo->existsByPostalCode($s->address->postalCode),
        ));

        return array_slice($inZone, 0, self::LIMIT);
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

        $type = trim((string) ($props['type'] ?? ''));
        if (!in_array($type, ['housenumber', 'street'], true)) {
            return null;
        }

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
