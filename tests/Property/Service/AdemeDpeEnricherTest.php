<?php

declare(strict_types=1);

namespace App\Tests\Property\Service;

use App\Property\Dto\PropertyEnrichmentResult;
use App\Property\Enum\PropertyType;
use App\Property\Service\AdemeDpeEnricher;
use App\Property\Service\CompositePropertyEnricher;
use App\Property\Service\RnbBuildingFallbackEnricher;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

final class AdemeDpeEnricherTest extends TestCase
{
    public function testSingleMatchPreFillsPropertyData(): void
    {
        $client = new MockHttpClient([
            new MockResponse(json_encode([
                'results' => [[
                    'numero_dpe' => '2477E0001234',
                    'type_batiment' => 'maison',
                    'surface_habitable_logement' => 112.4,
                    'annee_construction' => 1982,
                    'etiquette_dpe' => 'c',
                    'date_etablissement_dpe' => '2024-03-14',
                ]],
            ], JSON_THROW_ON_ERROR)),
        ]);

        $result = (new AdemeDpeEnricher($client))->enrich('21 bd Robert Thiboust', '77700', 'Serris', '77449_0010_00021');

        self::assertSame(PropertyEnrichmentResult::STATUS_SINGLE, $result->status);
        self::assertCount(1, $result->candidates);
        self::assertSame(PropertyType::HOUSE, $result->candidates[0]->propertyType);
        self::assertSame(112, $result->candidates[0]->surface);
        self::assertSame(1982, $result->candidates[0]->constructionYear);
        self::assertSame('C', $result->candidates[0]->dpeClass);
        self::assertStringContainsString('ADEME', (string) $result->sourceNotice);
    }

    public function testMultipleMatchesInCoproprieteReturnsSelectorCandidates(): void
    {
        $client = new MockHttpClient([
            new MockResponse(json_encode([
                'results' => [
                    [
                        'numero_dpe' => '2475E1',
                        'type_batiment' => 'appartement',
                        'surface_habitable_logement' => 70,
                        'periode_construction' => 'avant 1948',
                        'numero_etage_appartement' => 2,
                        'etiquette_dpe' => 'D',
                    ],
                    [
                        'numero_dpe' => '2475E2',
                        'type_batiment' => 'appartement',
                        'surface_habitable_logement' => 45,
                        'periode_construction' => 'avant 1948',
                        'numero_etage_appartement' => 0,
                        'etiquette_dpe' => 'E',
                    ],
                ],
            ], JSON_THROW_ON_ERROR)),
        ]);

        $result = (new AdemeDpeEnricher($client))->enrich('32 av Michel Bizot', '75012', 'Paris', '75112_6302_00032');

        self::assertSame(PropertyEnrichmentResult::STATUS_MULTIPLE, $result->status);
        self::assertCount(2, $result->candidates);
        self::assertSame(1945, $result->candidates[0]->constructionYear);
        self::assertSame(2, $result->candidates[0]->floor);
    }

    public function testCompositeFallsBackToRnbWhenAdemeHasNoMatch(): void
    {
        $ademeClient = new MockHttpClient([
            new MockResponse(json_encode(['results' => []], JSON_THROW_ON_ERROR)),
            new MockResponse(json_encode(['results' => []], JSON_THROW_ON_ERROR)),
        ]);
        $rnbClient = new MockHttpClient([
            new MockResponse(json_encode(['results' => [['rnb_id' => 'RNB-77-001']]], JSON_THROW_ON_ERROR)),
        ]);

        $composite = new CompositePropertyEnricher(
            new AdemeDpeEnricher($ademeClient),
            new RnbBuildingFallbackEnricher($rnbClient),
        );

        $result = $composite->enrich('1 rue Neuve', '77700', 'Serris', '77449_0001', 48.84, 2.78);

        self::assertSame(PropertyEnrichmentResult::STATUS_FALLBACK, $result->status);
        self::assertCount(1, $result->candidates);
        self::assertSame('rnb', $result->candidates[0]->source);
    }

    public function testNetworkErrorDegradesGracefullyToNotFound(): void
    {
        $client = new MockHttpClient([
            new MockResponse('', ['http_code' => 503]),
            new MockResponse('', ['http_code' => 503]),
        ]);

        $result = (new AdemeDpeEnricher($client))->enrich('1 rue Test', '77700', 'Serris', '77449_9999');

        self::assertSame(PropertyEnrichmentResult::STATUS_NOT_FOUND, $result->status);
        self::assertSame([], $result->candidates);
    }
}
