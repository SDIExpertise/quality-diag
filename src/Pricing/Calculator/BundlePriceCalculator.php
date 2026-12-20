<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Diagnostic\Entity\Diagnostic;
use App\Package\Entity\DiagnosticPackage;
use App\Property\Enum\PropertyType;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

/**
 * Tarification dynamique des packs & formules (grille SDI Expertise 2026) :
 * - Tous les diagnostics standards partagent la même grille dégressive (identique Appartement & Maison) :
 *     0–110 m²   : 1 diag = 170 €, 2 = 190 €, 3 = 210 € (+20 €/diag au-delà)
 *     111–220 m² : 1 diag = 200 €, 2 = 230 €, 3 = 260 € (+30 €/diag au-delà)
 *     221+ m²    : 1 diag = 230 €, 2 = 260 €, 3 = 290 € (+30 €/diag au-delà)
 * - Si le pack recommandé est complet et dispose d'une grille 2D (surface × année), on applique ce tarif pack.
 * - Exceptions hors formule (prix unitaire propre) : Assainissement, Audit Énergétique, État des lieux.
 */
final class BundlePriceCalculator
{
    private const array EXCLUDED_REFS = [
        'ASSAINISSEMENT',
        'ASSAINISSEMENT-COLLECTIF',
        'ASSAINISSEMENT-NON-COLLECTIF',
        'AUDIT-ENERGETIQUE',
        'ETAT-DES-LIEUX',
    ];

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
     * Calcule le prix TTC des diagnostics standards sélectionnés.
     */
    public function standardBundleTotalTtc(
        int $standardCount,
        ?int $surface,
        ?int $constructionYear = null,
        ?DiagnosticPackage $package = null,
        bool $isCompletePack = false,
        ?Currency $currency = null,
    ): Money {
        $currency ??= Currency::eur();
        if ($standardCount <= 0) {
            return Money::of('0', $currency);
        }

        $packGridPrice = null;
        if (null !== $package) {
            $packGridPrice = $this->lookupPackageGridPrice($package, $surface, $constructionYear);
        }

        if ($isCompletePack && null !== $packGridPrice) {
            return Money::of((string) $packGridPrice, $currency);
        }

        // Grille Pack Formule (Appartement & Maison identiques)
        [$base, $step] = match (true) {
            null === $surface || $surface <= 110 => [170, 20],
            $surface <= 220 => [200, 30],
            default => [230, 30],
        };

        $formulaPrice = $base + max(0, $standardCount - 1) * $step;

        if (null !== $packGridPrice && $formulaPrice > $packGridPrice) {
            $formulaPrice = $packGridPrice;
        }

        return Money::of((string) $formulaPrice, $currency);
    }

    /**
     * Lit la grille 2D stockée dans `discountRules` (`rows` × `cols`).
     */
    private function lookupPackageGridPrice(DiagnosticPackage $package, ?int $surface, ?int $constructionYear): ?int
    {
        $rules = $package->discountRules();
        $rows = $rules['rows'] ?? null;
        $cols = $rules['cols'] ?? null;
        if (!is_array($rows) || !is_array($cols) || [] === $rows || [] === $cols) {
            return null;
        }

        // Ne lire ici que les grilles par année de construction (Vente / Location / Locaux)
        if (str_contains(mb_strtolower((string) ($rules['col_header'] ?? '')), 'nombre')) {
            return null;
        }

        $colIdx = $this->resolveYearColumnIndex($cols, $constructionYear);
        $row = $this->resolveSurfaceRow($rows, $surface);
        if (null === $row || !isset($row['prices']) || !is_array($row['prices'])) {
            return null;
        }

        $price = $row['prices'][$colIdx] ?? null;

        return is_numeric($price) ? (int) $price : null;
    }

    /** @param list<mixed> $cols */
    private function resolveYearColumnIndex(array $cols, ?int $year): int
    {
        $count = count($cols);
        if (2 === $count) {
            return (null !== $year && $year >= 1997) ? 1 : 0;
        }
        // 4 colonnes : Avant 1948 | 1948–1997 | Après 1997 | Moins de 15 ans
        if (null === $year) {
            return min(1, $count - 1);
        }
        $currentYear = (int) (new \DateTimeImmutable())->format('Y');
        if ($year < 1948) {
            return 0;
        }
        if ($year <= 1997) {
            return min(1, $count - 1);
        }
        if ($currentYear - $year < 15) {
            return min(3, $count - 1);
        }

        return min(2, $count - 1);
    }

    /**
     * @param list<mixed> $rows
     * @return array<string, mixed>|null
     */
    private function resolveSurfaceRow(array $rows, ?int $surface): ?array
    {
        $effectiveSurface = $surface ?? 70;

        foreach ($rows as $row) {
            if (!is_array($row) || !isset($row['label'])) {
                continue;
            }
            $label = (string) $row['label'];
            if (preg_match('/(\d+)\s*[–-]\s*(\d+)\s*m²/u', $label, $m)) {
                if ($effectiveSurface >= (int) $m[1] && $effectiveSurface <= (int) $m[2]) {
                    return $row;
                }
            }
        }

        // Grilles T1–T7 (appartement) : mapping approximatif par tranche de surface
        $tIndex = match (true) {
            $effectiveSurface <= 30 => 0,
            $effectiveSurface <= 50 => 1,
            $effectiveSurface <= 75 => 2,
            $effectiveSurface <= 100 => 3,
            $effectiveSurface <= 130 => 4,
            $effectiveSurface <= 160 => 5,
            default => 6,
        };

        $candidate = $rows[min($tIndex, count($rows) - 1)] ?? $rows[0] ?? null;
        if (is_array($candidate) && isset($candidate['prices']) && is_array($candidate['prices'])) {
            return $candidate;
        }

        // Dernière ligne avec prix valide si "Au-delà" = null
        for ($i = count($rows) - 1; $i >= 0; --$i) {
            if (is_array($rows[$i]) && isset($rows[$i]['prices']) && is_array($rows[$i]['prices'])) {
                return $rows[$i];
            }
        }

        return null;
    }
}
