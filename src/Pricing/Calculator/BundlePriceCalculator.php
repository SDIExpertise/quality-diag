<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Diagnostic\Entity\Diagnostic;
use App\Pricing\Repository\BundlePriceGridRepository;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

/**
 * Tarification dynamique des packs (grille Liciweb +20 €, plancher 170 €) :
 * - Grille forfaitaire par (type de bien × tranche de surface × nb diagnostics packables).
 * - Maison > 150 m² ou nb > 7 diagnostics → sur devis (null).
 * - Exceptions hors formule (prix unitaire propre) : Assainissement, Audit Énergétique, État des lieux.
 */
final class BundlePriceCalculator
{
    public function __construct(
        private readonly ?BundlePriceGridRepository $grids = null,
    ) {}

    private const array EXCLUDED_REFS = [
        'ASSAINISSEMENT',
        'ASSAINISSEMENT-COLLECTIF',
        'ASSAINISSEMENT-NON-COLLECTIF',
        'AUDIT-ENERGETIQUE',
        'ETAT-DES-LIEUX',
        'ERP',
    ];

    public const string ERP_PRICE_TTC = '25.00';

    // Grille Liciweb exacte, plancher 170 €. Index = nb diagnostics − 1 (0..6 pour 1..7 diags).
    private const array GRID = [
        'apartment_small' => [170, 190, 230, 290, 330, 380, 430], // Appart < 60 m²
        'apartment_large' => [170, 210, 250, 300, 350, 400, 450], // Appart ≥ 60 m²
        'house_xs'        => [170, 210, 250, 300, 350, 400, 430], // Maison < 70 m²
        'house_sm'        => [170, 240, 280, 330, 380, 430, 460], // Maison 71–120 m²
        'house_md'        => [200, 270, 310, 360, 410, 460, 490], // Maison 121–150 m²
        // Maison > 150 m² → null (sur devis)
    ];

    public const string PLOMB_MAJORATION_TTC  = '40.00';
    public const string TERMITES_MAJORATION_TTC = '40.00';

    public const int TRAVEL_FREE_THRESHOLD = 4; // > 3 diagnostics => déplacement offert (prod Quote.php)

    public function isExcludedFromBundle(Diagnostic $diagnostic): bool
    {
        return $this->isExcludedReference($diagnostic->reference());
    }

    public function isAssainissement(string $reference): bool
    {
        return str_starts_with(strtoupper(trim($reference)), 'ASSAINISSEMENT');
    }

    public function isAuditEnergetique(string $reference): bool
    {
        return str_starts_with(strtoupper(trim($reference)), 'AUDIT-ENERGETIQUE');
    }

    public function isEtatDesLieux(string $reference): bool
    {
        return str_starts_with(strtoupper(trim($reference)), 'ETAT-DES-LIEUX');
    }

    public function isErp(string $reference): bool
    {
        return 'ERP' === strtoupper(trim($reference));
    }

    public function isPlombCrep(string $reference): bool
    {
        return str_starts_with(strtoupper(trim($reference)), 'PLOMB');
    }

    public function isTermites(string $reference): bool
    {
        return 'TERMITES' === strtoupper(trim($reference));
    }

    /**
     * Barème officiel Audit Énergétique (maisons / immeuble monopropriétaire, obligatoire E/F/G depuis 2025) :
     * ≤ 80 m² : 600 €, 81–140 : 700 €, 141–180 : 900 €, 181–240 : 1 100 €, 241–320 : 1 450 €, > 320 : sur devis.
     */
    public function auditEnergetiquePriceTtc(?int $surface, ?Currency $currency = null): ?Money
    {
        $currency ??= Currency::eur();
        $s = $surface ?? 70;

        $price = match (true) {
            $s <= 80 => '600.00',
            $s <= 140 => '700.00',
            $s <= 180 => '900.00',
            $s <= 240 => '1100.00',
            $s <= 320 => '1450.00',
            default => null,
        };

        return null !== $price ? Money::of($price, $currency) : null;
    }

    /**
     * Barème officiel État des lieux (Non meublé / Meublé) jusqu'à 300 m² (sur devis au-delà).
     */
    public function etatDesLieuxPriceTtc(?int $surface, bool $furnished = false, ?Currency $currency = null): ?Money
    {
        $currency ??= Currency::eur();
        $s = $surface ?? 60;

        $tiers = [
            [30,  '160.00', '200.00'],
            [60,  '180.00', '240.00'],
            [90,  '190.00', '270.00'],
            [120, '210.00', '300.00'],
            [150, '230.00', '370.00'],
            [180, '260.00', '490.00'],
            [210, '290.00', '550.00'],
            [240, '330.00', '590.00'],
            [270, '360.00', '640.00'],
            [300, '390.00', '720.00'],
        ];

        foreach ($tiers as [$max, $unfurnishedPrice, $furnishedPrice]) {
            if ($s <= $max) {
                return Money::of($furnished ? $furnishedPrice : $unfurnishedPrice, $currency);
            }
        }

        return null;
    }

    /**
     * Calcule le prix TTC d'une prestation hors pack (Assainissement, Audit Énergétique, État des lieux).
     */
    public function specialOptionPriceTtc(
        string $reference,
        PropertyType $propertyType,
        ?int $surface,
        bool $furnished = false,
        ?Currency $currency = null,
    ): ?Money {
        $currency ??= Currency::eur();
        if ($this->isErp($reference)) {
            return Money::of(self::ERP_PRICE_TTC, $currency);
        }
        if ($this->isAssainissement($reference)) {
            return $this->assainissementPriceTtc($propertyType, $surface, $currency);
        }
        if ($this->isAuditEnergetique($reference)) {
            return $this->auditEnergetiquePriceTtc($surface, $currency);
        }
        if ($this->isEtatDesLieux($reference)) {
            return $this->etatDesLieuxPriceTtc($surface, $furnished, $currency);
        }

        return null;
    }

    /**
     * Barème ferme SDI prod (table `assainissement_price`) :
     * - Appartement : 210 € TTC (forfait)
     * - Maison ≤ 150 m² : 250 € TTC
     * - Maison > 150 m² / autre : null (sur devis)
     */
    public function assainissementPriceTtc(PropertyType $propertyType, ?int $surface, ?Currency $currency = null): ?Money
    {
        $currency ??= Currency::eur();

        if (PropertyType::APARTMENT === $propertyType) {
            return Money::of('210.00', $currency);
        }
        if (PropertyType::HOUSE === $propertyType) {
            if (null === $surface || $surface <= 150) {
                return Money::of('250.00', $currency);
            }

            return null;
        }

        return null;
    }

    /**
     * Paliers de remise pack SDI prod (`Quote.php`) sur les diagnostics packables (hors assainissement/audit/EDL) :
     * 5 diags → 10 %, 6 diags → 15 %, 7+ diags → 20 %.
     */
    public function packDiscountRate(int $packableCount): int
    {
        return match (true) {
            $packableCount >= 7 => 20,
            $packableCount >= 6 => 15,
            $packableCount >= 5 => 10,
            default => 0,
        };
    }

    public function isTravelOffered(int $totalItemsCount): bool
    {
        return $totalItemsCount >= self::TRAVEL_FREE_THRESHOLD;
    }

    public function isExcludedReference(string $reference): bool
    {
        $ref = strtoupper(trim($reference));
        foreach (self::EXCLUDED_REFS as $prefix) {
            if ($ref === $prefix || str_starts_with($ref, $prefix)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Retourne le prix TTC forfaitaire pour N diagnostics standards.
     * Null = sur devis (maison > 150 m² ou N > 7).
     */
    public function standardBundleTotalTtc(
        int $standardCount,
        ?int $surface,
        ?PropertyType $propertyType = null,
        ?Currency $currency = null,
    ): ?Money {
        $currency ??= Currency::eur();
        if ($standardCount <= 0) {
            return Money::of('0', $currency);
        }

        $key = $this->resolveGridKey($propertyType, $surface);
        if (null === $key) {
            return null; // sur devis
        }

        $idx = min($standardCount, 7) - 1;

        // DB row takes precedence over hard-coded GRID constant when available
        if (null !== $this->grids) {
            $row = $this->grids->findByKey($key);
            if (null !== $row) {
                $price = $row->prices()[$idx] ?? null;

                return null !== $price ? Money::of((string) $price, $currency) : null;
            }
        }

        return Money::of((string) self::GRID[$key][$idx], $currency);
    }

    private function resolveGridKey(?PropertyType $propertyType, ?int $surface): ?string
    {
        $s = $surface ?? 70;

        if (PropertyType::HOUSE === $propertyType) {
            if ($s < 70) {
                return 'house_xs';
            }
            if ($s <= 120) {
                return 'house_sm';
            }
            if ($s <= 150) {
                return 'house_md';
            }

            return null; // > 150 m² → sur devis
        }

        // APARTMENT, OTHER ou null → grille appartement
        return $s < 60 ? 'apartment_small' : 'apartment_large';
    }
}
