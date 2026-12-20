<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Property\Dto\DetectedPropertyCandidate;
use App\Property\Dto\PropertyEnrichmentResult;
use App\Property\Enum\PropertyType;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Interroge l'API ouverte ADEME DPE (logements existants depuis 2021) sur l'identifiant BAN
 * (ou repli adresse + code postal). Dégrade silencieusement en cas d'indisponibilité.
 */
final class AdemeDpeEnricher implements PropertyEnricherInterface
{
    private const string ENDPOINT = 'https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines';
    private const int MAX_CANDIDATES = 8;

    public function __construct(private readonly HttpClientInterface $http)
    {
    }

    public function enrich(
        string $street,
        string $postalCode,
        string $city,
        ?string $banId = null,
        ?float $lat = null,
        ?float $lng = null,
    ): PropertyEnrichmentResult {
        $rows = [];
        if (null !== $banId && '' !== trim($banId)) {
            $rows = $this->query(sprintf('identifiant_ban:"%s"', $this->escape($banId)));
        }

        if ([] === $rows && '' !== trim($street) && '' !== trim($postalCode)) {
            $rows = $this->query(sprintf(
                'code_postal_ban:"%s" AND adresse_ban:"%s"',
                $this->escape($postalCode),
                $this->escape($street),
            ));
        }

        if ([] === $rows) {
            return PropertyEnrichmentResult::notFound();
        }

        $candidates = $this->deduplicateCandidates($rows);
        if ([] === $candidates) {
            return PropertyEnrichmentResult::notFound();
        }

        if (1 === count($candidates)) {
            $only = $candidates[0];
            $notice = $only->dpeDate
                ? sprintf('Données issues du dernier DPE connu (ADEME, %s) — vérifiez et ajustez si besoin.', $only->dpeDate)
                : 'Données issues du dernier DPE connu (ADEME) — vérifiez et ajustez si besoin.';

            return new PropertyEnrichmentResult(
                status: PropertyEnrichmentResult::STATUS_SINGLE,
                candidates: $candidates,
                sourceNotice: $notice,
            );
        }

        return new PropertyEnrichmentResult(
            status: PropertyEnrichmentResult::STATUS_MULTIPLE,
            candidates: array_slice($candidates, 0, self::MAX_CANDIDATES),
            sourceNotice: sprintf(
                '%d logements avec DPE recensés à cette adresse (source ADEME). Sélectionnez votre lot ou saisissez vos caractéristiques manuellement.',
                count($candidates),
            ),
        );
    }

    /** @return list<array<string, mixed>> */
    private function query(string $qs): array
    {
        try {
            $data = $this->http->request('GET', self::ENDPOINT, [
                'query' => [
                    'qs' => $qs,
                    'size' => 20,
                    'sort' => '-date_etablissement_dpe',
                    'select' => implode(',', [
                        'numero_dpe',
                        'type_batiment',
                        'surface_habitable_logement',
                        'annee_construction',
                        'periode_construction',
                        'etiquette_dpe',
                        'numero_etage_appartement',
                        'complement_adresse_logement',
                        'date_etablissement_dpe',
                    ]),
                ],
                'timeout' => 2.5,
            ])->toArray();
        } catch (ExceptionInterface) {
            return [];
        }

        $results = $data['results'] ?? [];

        return is_array($results) ? array_values(array_filter($results, 'is_array')) : [];
    }

    /**
     * @param list<array<string, mixed>> $rows
     * @return list<DetectedPropertyCandidate>
     */
    private function deduplicateCandidates(array $rows): array
    {
        $seen = [];
        $out = [];

        foreach ($rows as $row) {
            $type = $this->mapPropertyType($row['type_batiment'] ?? null);
            $surface = $this->toPositiveInt($row['surface_habitable_logement'] ?? null);
            $year = $this->resolveYear($row['annee_construction'] ?? null, $row['periode_construction'] ?? null);
            $period = isset($row['periode_construction']) ? trim((string) $row['periode_construction']) : null;
            $floor = $this->toNullableInt($row['numero_etage_appartement'] ?? null);
            $complement = isset($row['complement_adresse_logement']) ? trim((string) $row['complement_adresse_logement']) : null;
            $dpeClass = isset($row['etiquette_dpe']) ? strtoupper(trim((string) $row['etiquette_dpe'])) : null;
            $dpeDate = $this->formatDate($row['date_etablissement_dpe'] ?? null);
            $dpeNumber = isset($row['numero_dpe']) ? trim((string) $row['numero_dpe']) : null;

            $dedupKey = sprintf('%s|%s|%s|%s', $type?->value ?? '', $surface ?? '', $floor ?? '', mb_strtolower($complement ?? ''));
            if (isset($seen[$dedupKey])) {
                continue;
            }
            $seen[$dedupKey] = true;

            $out[] = new DetectedPropertyCandidate(
                source: 'ademe_dpe',
                sourceLabel: $dpeDate ? sprintf('DPE ADEME (%s)', $dpeDate) : 'DPE ADEME',
                dpeNumber: '' !== $dpeNumber ? $dpeNumber : null,
                propertyType: $type,
                surface: $surface,
                constructionYear: $year,
                constructionPeriod: '' !== $period ? $period : null,
                floor: $floor,
                complement: '' !== $complement ? $complement : null,
                dpeClass: '' !== $dpeClass ? $dpeClass : null,
                dpeDate: $dpeDate,
            );
        }

        return $out;
    }

    private function mapPropertyType(mixed $raw): ?PropertyType
    {
        $val = mb_strtolower(trim((string) ($raw ?? '')));

        return match ($val) {
            'appartement' => PropertyType::APARTMENT,
            'maison' => PropertyType::HOUSE,
            'immeuble' => PropertyType::BUILDING,
            default => null,
        };
    }

    private function resolveYear(mixed $rawYear, mixed $rawPeriod): ?int
    {
        $year = $this->toPositiveInt($rawYear);
        if (null !== $year && $year >= 1600 && $year <= 2100) {
            return $year;
        }

        $period = trim((string) ($rawPeriod ?? ''));
        if ('' === $period) {
            return null;
        }
        if (str_contains(mb_strtolower($period), 'avant 1948')) {
            return 1945;
        }
        if (preg_match('/(\d{4})/', $period, $m)) {
            return (int) $m[1];
        }

        return null;
    }

    private function formatDate(mixed $raw): ?string
    {
        $str = trim((string) ($raw ?? ''));
        if ('' === $str) {
            return null;
        }
        try {
            return (new \DateTimeImmutable($str))->format('d/m/Y');
        } catch (\Throwable) {
            return null;
        }
    }

    private function toPositiveInt(mixed $value): ?int
    {
        if (!is_numeric($value)) {
            return null;
        }
        $int = (int) round((float) $value);

        return $int > 0 ? $int : null;
    }

    private function toNullableInt(mixed $value): ?int
    {
        if (null === $value || '' === $value || !is_numeric($value)) {
            return null;
        }

        return (int) $value;
    }

    private function escape(string $value): string
    {
        return str_replace(['\\', '"'], ['\\\\', '\"'], trim($value));
    }
}
