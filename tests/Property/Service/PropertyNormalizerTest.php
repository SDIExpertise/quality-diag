<?php

declare(strict_types=1);

namespace App\Tests\Property\Service;

use App\Property\Service\PropertyNormalizer;
use PHPUnit\Framework\TestCase;

final class PropertyNormalizerTest extends TestCase
{
    private PropertyNormalizer $normalizer;

    protected function setUp(): void
    {
        $this->normalizer = new PropertyNormalizer();
    }

    public function testNormalizeAddressTrimsAndTitleCasesCity(): void
    {
        $address = $this->normalizer->normalizeAddress('  12 rue de la Paix  ', ' 75001 ', 'paris', 'france');

        self::assertSame('12 rue de la Paix', $address->street);
        self::assertSame('75001', $address->postalCode);
        self::assertSame('Paris', $address->city);
        self::assertSame('france', $address->country);
        self::assertNull($address->complement);
    }

    public function testNormalizeAddressWithComplement(): void
    {
        $address = $this->normalizer->normalizeAddress('12 rue de la Paix', '75001', 'Paris', 'France', '  Bât B  ');

        self::assertSame('Bât B', $address->complement);
    }

    public function testNormalizeAddressEmptyComplementBecomesNull(): void
    {
        $address = $this->normalizer->normalizeAddress('12 rue de la Paix', '75001', 'Paris', 'France', '   ');

        self::assertNull($address->complement);
    }

    public function testNormalizeSurfaceRejectsZeroOrNegative(): void
    {
        self::assertNull($this->normalizer->normalizeSurface(0));
        self::assertNull($this->normalizer->normalizeSurface(-10));
        self::assertNull($this->normalizer->normalizeSurface(null));
    }

    public function testNormalizeSurfacePassesPositive(): void
    {
        self::assertSame(120, $this->normalizer->normalizeSurface(120));
    }

    public function testNormalizeConstructionYearRejectsOutOfRange(): void
    {
        self::assertNull($this->normalizer->normalizeConstructionYear(999));
        self::assertNull($this->normalizer->normalizeConstructionYear((int) date('Y') + 2));
        self::assertNull($this->normalizer->normalizeConstructionYear(null));
    }

    public function testNormalizeConstructionYearPassesValid(): void
    {
        self::assertSame(1950, $this->normalizer->normalizeConstructionYear(1950));
        self::assertSame((int) date('Y'), $this->normalizer->normalizeConstructionYear((int) date('Y')));
    }

    public function testNormalizeCharacteristicsTrimsStringsAndDropsNull(): void
    {
        $result = $this->normalizer->normalizeCharacteristics([
            'hasCellar' => true,
            'occupation' => '  occupé  ',
            'dropped' => null,
        ]);

        self::assertTrue($result['hasCellar']);
        self::assertSame('occupé', $result['occupation']);
        self::assertArrayNotHasKey('dropped', $result);
    }
}
