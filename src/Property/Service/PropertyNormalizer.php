<?php

declare(strict_types=1);

namespace App\Property\Service;

use App\Shared\Address\Address;

final class PropertyNormalizer
{
    private const int MIN_CONSTRUCTION_YEAR = 1000;

    public function normalizeAddress(
        string $street,
        string $postalCode,
        string $city,
        string $country = 'France',
        ?string $complement = null,
    ): Address {
        return new Address(
            street: trim($street),
            postalCode: trim($postalCode),
            city: mb_convert_case(trim($city), MB_CASE_TITLE),
            country: trim($country),
            complement: null !== $complement && '' !== trim($complement) ? trim($complement) : null,
        );
    }

    public function normalizeSurface(?int $surface): ?int
    {
        if (null === $surface || $surface <= 0) {
            return null;
        }

        return $surface;
    }

    public function normalizeConstructionYear(?int $year): ?int
    {
        if (null === $year) {
            return null;
        }

        $maxYear = (int) (new \DateTimeImmutable())->format('Y') + 1;

        if ($year < self::MIN_CONSTRUCTION_YEAR || $year > $maxYear) {
            return null;
        }

        return $year;
    }

    public function normalizeFloor(?int $floor): ?int
    {
        return $floor;
    }

    public function normalizeRoomCount(?int $count): ?int
    {
        if (null === $count || $count <= 0) {
            return null;
        }

        return $count;
    }

    public function normalizeLevelCount(?int $count): ?int
    {
        if (null === $count || $count <= 0) {
            return null;
        }

        return $count;
    }

    /**
     * Normalise les champs libres : trim les strings, ignore les null.
     *
     * @param array<string, mixed> $raw
     * @return array<string, mixed>
     */
    public function normalizeCharacteristics(array $raw): array
    {
        $result = [];
        foreach ($raw as $key => $value) {
            if (null === $value) {
                continue;
            }
            $result[$key] = is_string($value) ? trim($value) : $value;
        }

        return $result;
    }
}
