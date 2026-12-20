<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Property\Dto\PropertyEnrichmentResult;

final class NullPropertyEnricher implements PropertyEnricherInterface
{
    public function enrich(
        string $street,
        string $postalCode,
        string $city,
        ?string $banId = null,
        ?float $lat = null,
        ?float $lng = null,
    ): PropertyEnrichmentResult {
        return PropertyEnrichmentResult::notFound();
    }
}
