<?php

declare(strict_types=1);

namespace App\Diagnostic\Controller;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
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
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        $diagnostics = $this->diagnosticRepo->findActiveCatalog();
        $at = $this->clock->now();

        $startingPrices = [];
        foreach ($diagnostics as $d) {
            $rule = $this->pricingRepo->findApplicable($d->id(), $at);
            $startingPrices[(string) $d->id()] = $rule?->startingPriceHt();
        }

        // Group by category, preserve DiagnosticCategory order
        $byCategory = [];
        foreach (DiagnosticCategory::cases() as $cat) {
            $byCategory[$cat->value] = ['label' => $cat->label(), 'items' => []];
        }
        foreach ($diagnostics as $d) {
            $byCategory[$d->category()->value]['items'][] = $d;
        }
        $byCategory = array_filter($byCategory, fn (array $g) => [] !== $g['items']);

        return $this->render('diagnostic/index.html.twig', [
            'byCategory'    => $byCategory,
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

        $at = $this->clock->now();
        $rule = $this->pricingRepo->findApplicable($diagnostic->id(), $at);

        return $this->render('diagnostic/fiche.html.twig', [
            'diagnostic' => $diagnostic,
            'rule'       => $rule,
        ]);
    }
}
