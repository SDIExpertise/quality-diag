<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Property\Dto\DetectedPropertyCandidate;
use App\Property\Dto\PropertyEnrichmentResult;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Fallback léger sur le Référentiel National des Bâtiments (RNB) lorsque aucun DPE ADEME
 * n'est trouvé à l'adresse. Dégrade silencieusement vers `not_found`.
 */
final class RnbBuildingFallbackEnricher implements PropertyEnricherInterface
{
    private const string ENDPOINT = 'https://rnb-api.beta.gouv.fr/api/alpha/buildings/closest/';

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
        if (null === $lat || null === $lng) {
            return PropertyEnrichmentResult::notFound();
        }

        try {
            $data = $this->http->request('GET', self::ENDPOINT, [
                'query' => ['point' => sprintf('%F,%F', $lat, $lng), 'radius' => 30],
                'timeout' => 2.0,
            ])->toArray();
        } catch (ExceptionInterface) {
            return PropertyEnrichmentResult::notFound();
        }

        $results = $data['results'] ?? [];
        if (!is_array($results) || [] === $results || !is_array($results[0])) {
            return PropertyEnrichmentResult::notFound();
        }

        $rnbId = isset($results[0]['rnb_id']) ? (string) $results[0]['rnb_id'] : null;
        if (null === $rnbId || '' === $rnbId) {
            return PropertyEnrichmentResult::notFound();
        }

        return new PropertyEnrichmentResult(
            status: PropertyEnrichmentResult::STATUS_FALLBACK,
            candidates: [
                new DetectedPropertyCandidate(
                    source: 'rnb',
                    sourceLabel: sprintf('Référentiel Bâtiments (RNB %s)', $rnbId),
                    dpeNumber: null,
                    propertyType: null,
                    surface: null,
                    constructionYear: null,
                    constructionPeriod: null,
                    floor: null,
                    complement: null,
                    dpeClass: null,
                    dpeDate: null,
                ),
            ],
            sourceNotice: 'Aucun DPE récent trouvé à cette adresse (bâtiment identifié au RNB). Complétez les informations de votre bien.',
        );
    }
}
