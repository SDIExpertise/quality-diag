<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Zone\Entity\TravelRule;
use App\Zone\Entity\ZoneCommune;
use App\Zone\Enum\AssignmentCriterion;
use App\Zone\Enum\ZoneStatus;
use App\Zone\Repository\TravelRuleRepository;
use App\Zone\Repository\ZoneCommuneRepository;
use App\Zone\Repository\ZoneConfigRepository;
use App\Zone\Service\ZoneCommuneService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Uid\Ulid;

#[IsGranted('ROLE_ADMIN')]
#[Route('/admin/secteurs', name: 'admin_secteurs')]
final class SecteurController extends AbstractController
{
    public function __construct(
        private readonly ZoneCommuneRepository $communeRepo,
        private readonly TravelRuleRepository $ruleRepo,
        private readonly ZoneConfigRepository $configRepo,
        private readonly ZoneCommuneService $zoneService,
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('', name: '', methods: ['GET'])]
    public function index(): Response
    {
        $rules = $this->ruleRepo->findAllOrdered();
        $config = $this->configRepo->getConfig();

        $stats = [
            'total' => $this->communeRepo->count([]),
            'en_zone' => $this->communeRepo->count(['zoneStatus' => ZoneStatus::EnZone]),
            'supplement' => $this->communeRepo->count(['zoneStatus' => ZoneStatus::Supplement]),
            'hors_zone' => $this->communeRepo->count(['zoneStatus' => ZoneStatus::HorsZone]),
        ];

        return $this->render('backoffice/secteur/index.html.twig', [
            'rules' => $rules,
            'config' => $config,
            'stats' => $stats,
            'criteria' => AssignmentCriterion::cases(),
        ]);
    }

    #[Route('/api/data', name: '_api_data', methods: ['GET'])]
    public function apiData(): JsonResponse
    {
        $communes = $this->communeRepo->findAllForMap();
        $config = $this->configRepo->getConfig();

        $data = array_map(function (ZoneCommune $z) use ($config): array {
            $technicien = $z->forcedTechnicien ?? $this->zoneService->resolveAssignedTechnicien($z, $config->assignmentCriterion);

            return [
                'id' => (string) $z->getId(),
                'codePostal' => $z->codePostal,
                'commune' => $z->commune,
                'departement' => $z->departement,
                'lat' => $z->latitude,
                'lng' => $z->longitude,
                'status' => $z->zoneStatus->value,
                'statusLabel' => $z->zoneStatus->label(),
                'technicien' => $technicien,
                'forcedTechnicien' => $z->forcedTechnicien,
                'allowOnlineBooking' => $z->allowOnlineBooking,
                'distances' => [
                    'bureau_serris' => ['km' => $z->bureauSerrisKm, 'min' => $z->bureauSerrisMin],
                    'andre' => ['km' => $z->andreKm, 'min' => $z->andreMin],
                    'lucas' => ['km' => $z->lucasKm, 'min' => $z->lucasMin],
                    'sebastien' => ['km' => $z->sebastienKm, 'min' => $z->sebastienMin],
                ],
            ];
        }, $communes);

        return $this->json($data);
    }

    #[Route('/commune/{id}/override', name: '_override', methods: ['POST'])]
    public function override(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('zone-override', (string) $request->request->get('_token'))) {
            return $this->json(['error' => 'Token CSRF invalide'], 403);
        }

        $ulid = Ulid::fromString($id);
        $commune = $this->communeRepo->find($ulid);

        if ($commune === null) {
            return $this->json(['error' => 'Commune introuvable'], 404);
        }

        $forcedTechnicien = $request->request->get('forced_technicien');
        $horsZone = $request->request->getBoolean('hors_zone');

        if ($horsZone) {
            $commune->zoneStatus = ZoneStatus::HorsZone;
            $commune->allowOnlineBooking = false;
            $commune->forcedTechnicien = null;
        } elseif ($forcedTechnicien !== null && $forcedTechnicien !== '') {
            $commune->forcedTechnicien = $forcedTechnicien;
            // Restaure le statut calculé si ce n'était qu'un override hors_zone manuel
            if ($commune->zoneStatus === ZoneStatus::HorsZone) {
                $this->zoneService->recalculateAllStatuses();
            }
        } else {
            $commune->forcedTechnicien = null;
        }

        $commune->updatedAt = new \DateTimeImmutable();
        $this->em->flush();

        return $this->json(['ok' => true]);
    }

    #[Route('/rules', name: '_rules', methods: ['POST'])]
    public function saveRules(Request $request): Response
    {
        if (!$this->isCsrfTokenValid('zone-rules', (string) $request->request->get('_token'))) {
            $this->addFlash('danger', 'Token CSRF invalide.');

            return $this->redirectToRoute('admin_secteurs');
        }

        // Critère d'affectation
        $criterionValue = (string) $request->request->get('assignment_criterion', AssignmentCriterion::PlusProchemKm->value);
        $config = $this->configRepo->getConfig();
        $config->assignmentCriterion = AssignmentCriterion::from($criterionValue);
        $this->em->persist($config);

        // Suppression + re-création des tranches
        foreach ($this->ruleRepo->findAll() as $rule) {
            $this->em->remove($rule);
        }
        $this->em->flush();

        $rulesData = $request->request->all('rules');
        $position = 1;

        foreach ($rulesData as $ruleRow) {
            $minKm = (float) ($ruleRow['min_km'] ?? 0);
            $maxKmRaw = trim((string) ($ruleRow['max_km'] ?? ''));
            $maxKm = $maxKmRaw !== '' ? (float) $maxKmRaw : null;
            $supplement = number_format((float) ($ruleRow['supplement_eur'] ?? 0), 2, '.', '');
            $allowOnline = isset($ruleRow['allow_online_booking']);

            $rule = new TravelRule(
                minKm: $minKm,
                maxKm: $maxKm,
                supplementEur: $supplement,
                allowOnlineBooking: $allowOnline,
                position: $position++,
            );
            $this->em->persist($rule);
        }

        $this->em->flush();

        $this->zoneService->recalculateAllStatuses();

        $this->addFlash('success', 'Règles mises à jour et zones recalculées.');

        return $this->redirectToRoute('admin_secteurs');
    }
}
