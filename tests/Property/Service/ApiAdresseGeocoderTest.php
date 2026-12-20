<?php

declare(strict_types=1);

namespace App\Tests\Property\Service;

use App\Property\Service\ApiAdresseGeocoder;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

final class ApiAdresseGeocoderTest extends TestCase
{
    public function testSuggestMapsFeaturesToSuggestions(): void
    {
        $body = json_encode(['features' => [
            [
                'geometry' => ['coordinates' => [2.3315, 48.8686]],
                'properties' => ['label' => '12 Rue de la Paix 75002 Paris', 'name' => '12 Rue de la Paix', 'postcode' => '75002', 'city' => 'Paris'],
            ],
            ['geometry' => ['coordinates' => [0, 0]], 'properties' => ['label' => 'Incomplet']],
        ]], JSON_THROW_ON_ERROR);

        $geocoder = new ApiAdresseGeocoder(new MockHttpClient(new MockResponse($body)));
        $result = $geocoder->suggest('12 rue de la paix');

        self::assertCount(1, $result);
        self::assertSame('75002', $result[0]->address->postalCode);
        self::assertSame('Paris', $result[0]->address->city);
        self::assertEqualsWithDelta(48.8686, $result[0]->lat, 0.0001);
    }

    public function testShortQueryDoesNotCallApi(): void
    {
        $client = new MockHttpClient(static fn () => throw new \LogicException('Should not be called'));

        self::assertSame([], (new ApiAdresseGeocoder($client))->suggest('ab'));
    }

    public function testNetworkFailureDegradesToEmpty(): void
    {
        $geocoder = new ApiAdresseGeocoder(new MockHttpClient(new MockResponse('', ['http_code' => 503])));

        self::assertSame([], $geocoder->suggest('12 rue de la paix'));
    }
}
