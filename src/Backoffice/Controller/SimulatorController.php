<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Backoffice\Form\SimulatorRequestType;
use App\Backoffice\Service\BackofficeRuleEvaluator;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Service\PackageRecommender;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Service\PricingSimulator;
use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;
use App\Qualification\Enum\RecommendationLevel;
use App\Qualification\Repository\QualificationRuleRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class SimulatorController extends AbstractController
{
    public function __construct(
        private readonly QualificationRuleRepository $qualificationRules,
        private readonly BackofficeRuleEvaluator $evaluator,
        private readonly DiagnosticRepository $diagnostics,
        private readonly PricingSimulator $pricingSimulator,
        private readonly PackageRecommender $packageRecommender,
    ) {
    }

    #[Route('/admin/simulator', name: 'admin_simulator', methods: ['GET'])]
    public function __invoke(Request $request): Response
    {
        $form = $this->createForm(SimulatorRequestType::class);
        $form->handleRequest($request);

        $results = null;

        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            $projectType = ProjectType::from($data['projectType']);
            $propertyType = PropertyType::from($data['propertyType']);
            $surface = $data['surface'] ? (int) $data['surface'] : null;
            $constructionYear = $data['constructionYear'] ? (int) $data['constructionYear'] : null;
            $now = new \DateTimeImmutable();

            $rules = $this->qualificationRules->findActiveAt($now);
            $diagnosticRows = [];

            foreach ($rules as $rule) {
                $recommendation = $this->evaluator->evaluate(
                    $rule,
                    $projectType,
                    $propertyType,
                    $surface,
                    $constructionYear,
                );

                if (RecommendationLevel::NOT_APPLICABLE === $recommendation) {
                    continue;
                }

                $diagnostic = $this->diagnostics->findOneByReference($rule->diagnosticReference());
                $priceQuote = null;

                if ($diagnostic !== null && $surface !== null) {
                    $context = new PricingContext(at: $now, surface: $surface);
                    try {
                        $priceQuote = $this->pricingSimulator->simulate($diagnostic, $context);
                    } catch (\Throwable) {
                        // No pricing rule configured for this diagnostic — skip price
                    }
                }

                $diagnosticRows[] = [
                    'reference' => $rule->diagnosticReference(),
                    'name' => $diagnostic?->name() ?? $rule->name(),
                    'recommendation' => $recommendation,
                    'note' => $rule->resultNote(),
                    'priceQuote' => $priceQuote,
                ];
            }

            $packs = $this->packageRecommender->eligibleFor($projectType, $now, $propertyType);

            $results = [
                'diagnostics' => $diagnosticRows,
                'packs' => $packs,
                'projectType' => $projectType,
                'propertyType' => $propertyType,
                'surface' => $surface,
                'constructionYear' => $constructionYear,
            ];
        }

        return $this->render('backoffice/simulator.html.twig', [
            'form' => $form->createView(),
            'results' => $results,
        ]);
    }
}
