<?php

declare(strict_types=1);

namespace App\Property\Enum;

/**
 * Périodes de construction réglementaires utilisées pour déterminer les diagnostics obligatoires :
 * - BEFORE_1948       : Plomb (avant 1949) + Amiante (avant 1997) + Élec/Gaz (> 15 ans)
 * - BETWEEN_1948_1997 : Amiante (avant 1997) + Élec/Gaz (> 15 ans)
 * - AFTER_1997        : Élec/Gaz (> 15 ans), hors Plomb et Amiante
 * - UNDER_15_YEARS    : Hors Plomb, hors Amiante, hors Élec/Gaz (< 15 ans)
 */
enum ConstructionPeriod: string
{
    case BEFORE_1948 = 'before_1948';
    case BETWEEN_1948_1997 = '1948_1997';
    case AFTER_1997 = 'after_1997';
    case UNDER_15_YEARS = 'under_15_years';

    /** Libellé court pour les boutons de sélection. */
    public function label(): string
    {
        return match ($this) {
            self::BEFORE_1948 => '< 1948',
            self::BETWEEN_1948_1997 => '1948 - 1997',
            self::AFTER_1997 => '> 1997',
            self::UNDER_15_YEARS => '-15 ans',
        };
    }

    /** Libellé lisible pour les récapitulatifs et PDF. */
    public function longLabel(): string
    {
        return match ($this) {
            self::BEFORE_1948 => 'avant 1948',
            self::BETWEEN_1948_1997 => 'entre 1948 et 1997',
            self::AFTER_1997 => 'après 1997 (+15 ans)',
            self::UNDER_15_YEARS => 'moins de 15 ans',
        };
    }

    /**
     * Année représentative stockée dans `Property::$constructionYear` (int),
     * compatible avec toutes les règles réglementaires (Plomb < 1949, Amiante < 1997, Élec/Gaz >= 15 ans).
     */
    public function representativeYear(?int $currentYear = null): int
    {
        $now = $currentYear ?? (int) (new \DateTimeImmutable())->format('Y');

        return match ($this) {
            self::BEFORE_1948 => 1940,
            self::BETWEEN_1948_1997 => 1975,
            self::AFTER_1997 => max(1998, min(2005, $now - 20)),
            self::UNDER_15_YEARS => $now - 5,
        };
    }

    /**
     * Classe n'importe quelle année de construction (ex. issue d'un DPE ADEME) dans sa tranche réglementaire.
     */
    public static function fromYear(int $year, ?int $currentYear = null): self
    {
        $now = $currentYear ?? (int) (new \DateTimeImmutable())->format('Y');

        if ($year < 1949) {
            return self::BEFORE_1948;
        }
        if ($year <= 1997) {
            return self::BETWEEN_1948_1997;
        }
        if (($now - $year) < 15) {
            return self::UNDER_15_YEARS;
        }

        return self::AFTER_1997;
    }
}
