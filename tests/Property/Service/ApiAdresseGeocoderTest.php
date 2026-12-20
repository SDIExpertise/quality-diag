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

    public function testSuggestExcludesOutOfIleDeFranceAddresses(): void
    {
        $body = json_encode(['features' => [
            [
                'geometry' => ['coordinates' => [7.262, 43.710]],
                'properties' => ['id' => '06088_1', 'label' => '10 Promenade des Anglais 06000 Nice', 'name' => '10 Promenade des Anglais', 'postcode' => '06000', 'city' => 'Nice'],
            ],
            [
                'geometry' => ['coordinates' => [-0.579, 44.837]],
                'properties' => ['id' => '33063_1', 'label' => '5 Cours de l’Intendance 33000 Bordeaux', 'name' => '5 Cours de l’Intendance', 'postcode' => '33000', 'city' => 'Bordeaux'],
            ],
            [
                'geometry' => ['coordinates' => [2.785, 48.845]],
                'properties' => ['id' => '77449_1', 'label' => '21 bd Robert Thiboust 77700 Serris', 'name' => '21 bd Robert Thiboust', 'postcode' => '77700', 'city' => 'Serris'],
            ],
        ]], JSON_THROW_ON_ERROR);

        $result = (new ApiAdresseGeocoder(new MockHttpClient(new MockResponse($body))))->suggest('21 boulevard');

        self::assertCount(1, $result);
        self::assertSame('77700', $result[0]->address->postalCode);
        self::assertFalse(ApiAdresseGeocoder::isAllowedPostalCode('06000'));
        self::assertFalse(ApiAdresseGeocoder::isAllowedPostalCode('33000'));
        self::assertTrue(ApiAdresseGeocoder::isAllowedPostalCode('77700'));
    }
}
