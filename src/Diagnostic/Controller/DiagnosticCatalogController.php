<?php

declare(strict_types=1);

namespace App\Diagnostic\Controller;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Pricing\Calculator\BundlePriceCalculator;
use App\Pricing\Repository\PricingRuleRepository;
use App\Shared\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/diagnostics', name: 'diagnostic_')]
final class DiagnosticCatalogController extends AbstractController
{
    public function __construct(
        private readonly DiagnosticRepository $diagnosticRepo,
        private readonly PricingRuleRepository $pricingRepo,
        private readonly ClockInterface $clock,
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
    ) {
    }

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        $diagnostics = $this->diagnosticRepo->findActiveCatalog();

        $startingPrices = [];
        foreach ($diagnostics as $d) {
            $startingPrices[(string) $d->id()] = $this->startingPriceTtc($d);
        }

        $byCategory = [];
        foreach (DiagnosticCategory::cases() as $cat) {
            $byCategory[$cat->value] = ['label' => $cat->label(), 'items' => []];
        }
        foreach ($diagnostics as $d) {
            $byCategory[$d->category()->value]['items'][] = $d;
        }
        $byCategory = array_filter($byCategory, fn (array $g) => [] !== $g['items']);

        return $this->render('diagnostic/index.html.twig', [
            'byCategory' => $byCategory,
            'startingPrices' => $startingPrices,
        ]);
    }

    #[Route('/{reference}', name: 'fiche', methods: ['GET'])]
    public function fiche(string $reference): Response
    {
        $diagnostic = $this->diagnosticRepo->findOneByReference($reference);
        if (null === $diagnostic) {
            throw $this->createNotFoundException(sprintf('Diagnostic "%s" introuvable.', $reference));
        }

        return $this->render('diagnostic/fiche.html.twig', [
            'diagnostic' => $diagnostic,
            'startingPriceTtc' => $this->startingPriceTtc($diagnostic),
            'tariff' => $this->buildTariffGrid($diagnostic),
        ]);
    }

    private function startingPriceTtc(Diagnostic $diagnostic): int
    {
        $ref = $diagnostic->reference();
        if ($this->bundlePrices->isAssainissement($ref)) {
            return 210;
        }
        if ($this->bundlePrices->isAuditEnergetique($ref)) {
            return 600;
        }
        if ($this->bundlePrices->isEtatDesLieux($ref)) {
            return 160;
        }

        return 170;
    }

    /** @return array{kind: string, title: string, note: string, cols: list<string>, rows: list<array{label: string, values: list<string>}>} */
    private function buildTariffGrid(Diagnostic $diagnostic): array
    {
        $ref = $diagnostic->reference();

        if ($this->bundlePrices->isAssainissement($ref)) {
            return [
                'kind' => 'assainissement',
                'title' => 'Barème TTC — Diagnostic Assainissement (hors pack)',
                'note' => 'Prestation facturée hors pack, tout compris.',
                'cols' => ['Type de bien', 'Tarif TTC'],
                'rows' => [
                    ['label' => 'Appartement (toutes surfaces)', 'values' => ['210 € TTC']],
                    ['label' => 'Maison individuelle jusqu’à 150 m²', 'values' => ['250 € TTC']],
                    ['label' => 'Maison individuelle au-delà de 150 m²', 'values' => ['Sur devis']],
                ],
            ];
        }

        if ($this->bundlePrices->isAuditEnergetique($ref)) {
            return [
                'kind' => 'audit',
                'title' => 'Barème TTC — Audit Énergétique réglementaire',
                'note' => 'Obligatoire depuis le 1er janvier 2025 pour les maisons individuelles et immeubles monopropriétaires classés E, F ou G.',
                'cols' => ['Surface habitable', 'Tarif TTC'],
                'rows' => [
                    ['label' => '50 – 80 m²', 'values' => ['600 € TTC']],
                    ['label' => '81 – 140 m²', 'values' => ['700 € TTC']],
                    ['label' => '141 – 180 m²', 'values' => ['900 € TTC']],
                    ['label' => '181 – 240 m²', 'values' => ['1 100 € TTC']],
                    ['label' => '241 – 320 m²', 'values' => ['1 450 € TTC']],
                    ['label' => 'Au-delà de 320 m²', 'values' => ['Sur devis']],
                ],
            ];
        }

        if ($this->bundlePrices->isEtatDesLieux($ref)) {
            return [
                'kind' => 'edl',
                'title' => 'Barème TTC — État des lieux (Non meublé / Meublé)',
                'note' => 'Réalisé sur tablette avec photos horodatées et rapport PDF remis immédiatement.',
                'cols' => ['Surface', 'Non meublé', 'Meublé'],
                'rows' => [
                    ['label' => '0 – 30 m²', 'values' => ['160 €', '200 €']],
                    ['label' => '31 – 60 m²', 'values' => ['180 €', '240 €']],
                    ['label' => '61 – 90 m²', 'values' => ['190 €', '270 €']],
                    ['label' => '91 – 120 m²', 'values' => ['210 €', '300 €']],
                    ['label' => '121 – 150 m²', 'values' => ['230 €', '370 €']],
                    ['label' => '151 – 180 m²', 'values' => ['260 €', '490 €']],
                    ['label' => '181 – 210 m²', 'values' => ['290 €', '550 €']],
                    ['label' => '211 – 240 m²', 'values' => ['330 €', '590 €']],
                    ['label' => '241 – 270 m²', 'values' => ['360 €', '640 €']],
                    ['label' => '271 – 300 m²', 'values' => ['390 €', '720 €']],
                ],
            ];
        }

        return [
            'kind' => 'formula',
            'title' => 'Barème TTC — Tarif unitaire & formules groupées (Appartement & Maison)',
            'note' => 'Plus vous regroupez de diagnostics, plus le tarif baisse. Déplacement offert dès 4 diagnostics + 5 % de remise en payant en ligne.',
            'cols' => ['Surface habitable', '1 diagnostic', '2 diagnostics', '3 diagnostics'],
            'rows' => [
                ['label' => '0 – 110 m² (T1 – T3)', 'values' => ['170 € TTC', '190 € TTC', '210 € TTC']],
                ['label' => '111 – 220 m² (T4 – T6)', 'values' => ['200 € TTC', '230 € TTC', '260 € TTC']],
                ['label' => '221 m² et plus (T7+)', 'values' => ['230 € TTC', '260 € TTC', '290 € TTC']],
            ],
        ];
    }
}
