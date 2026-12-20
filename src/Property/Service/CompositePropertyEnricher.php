<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Property\Dto\PropertyEnrichmentResult;

/**
 * Chaîne d'enrichissement : ADEME DPE en priorité, puis fallback RNB si aucun DPE n'est trouvé.
 */
final class CompositePropertyEnricher implements PropertyEnricherInterface
{
    public function __construct(
        private readonly AdemeDpeEnricher $ademe,
        private readonly RnbBuildingFallbackEnricher $rnb,
    ) {
    }

    public function enrich(
        string $street,
        string $postalCode,
        string $city,
        ?string $banId = null,
        ?float $lat = null,
        ?float $lng = null,
    ): PropertyEnrichmentResult {
        $result = $this->ademe->enrich($street, $postalCode, $city, $banId, $lat, $lng);
        if (PropertyEnrichmentResult::STATUS_NOT_FOUND !== $result->status) {
            return $result;
        }

        return $this->rnb->enrich($street, $postalCode, $city, $banId, $lat, $lng);
    }
}
