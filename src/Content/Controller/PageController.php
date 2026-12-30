<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Repository\CommuneRepository;
use App\Content\Repository\ContentPageRepository;
use App\Content\Repository\TeamMemberRepository;
use App\Zone\Repository\ZoneCommuneRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class PageController extends AbstractController
{
    public function __construct(
        private readonly ContentPageRepository $pages,
        private readonly CommuneRepository $communes,
        private readonly TeamMemberRepository $teamMembers,
        private readonly ZoneCommuneRepository $zoneCommunes,
    ) {
    }

    #[Route('/le-cabinet', name: 'content_cabinet', methods: ['GET'])]
    public function cabinet(): Response
    {
        return $this->render('content/cabinet.html.twig', [
            'page' => $this->pages->findOneBySlug('qui-sommes-nous'),
            'team_members' => $this->teamMembers->findActiveForHome(),
        ]);
    }

    #[Route('/mentions-legales', name: 'content_mentions_legales', methods: ['GET'])]
    public function mentionsLegales(): Response
    {
        return $this->render('content/mentions_legales.html.twig', [
            'legacyPage' => $this->pages->findOneBySlug('mentions-legales'),
        ]);
    }

    #[Route('/politique-confidentialite', name: 'content_confidentialite', methods: ['GET'])]
    public function confidentialite(): Response
    {
        return $this->render('content/confidentialite.html.twig');
    }

    #[Route('/conditions-generales', name: 'content_cgv', methods: ['GET'])]
    public function cgv(): Response
    {
        return $this->render('content/cgv.html.twig');
    }

    #[Route('/preparer-ma-visite', name: 'content_preparer_visite', methods: ['GET'])]
    public function preparerVisite(): Response
    {
        return $this->render('content/preparer_visite.html.twig');
    }

    #[Route('/contact', name: 'content_contact', methods: ['GET', 'POST'])]
    public function contact(Request $request): Response
    {
        $errors = [];
        $sent = false;
        $values = [
            'name' => trim((string) $request->request->get('name', '')),
            'email' => trim((string) $request->request->get('email', '')),
            'phone' => trim((string) $request->request->get('phone', '')),
            'subject' => trim((string) $request->request->get('subject', '')),
            'message' => trim((string) $request->request->get('message', '')),
        ];

        if ($request->isMethod('POST')) {
            if (!$this->isCsrfTokenValid('contact_form', (string) $request->request->get('_token'))) {
                $errors[] = 'Jeton de sécurité invalide. Merci de réessayer.';
            }
            if ('' === $values['name']) {
                $errors[] = 'Veuillez indiquer votre nom.';
            }
            if ('' === $values['email'] || !filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
                $errors[] = 'Veuillez indiquer une adresse e-mail valide.';
            }
            if ('' === $values['message']) {
                $errors[] = 'Veuillez saisir votre message.';
            }

            if ([] === $errors) {
                $sent = true;
                $values = ['name' => '', 'email' => '', 'phone' => '', 'subject' => '', 'message' => ''];
            }
        }

        return $this->render('content/contact.html.twig', [
            'values' => $values,
            'errors' => $errors,
            'sent' => $sent,
        ]);
    }

    #[Route('/guides/{slug}', name: 'content_guide_show', methods: ['GET'])]
    public function guide(string $slug): Response
    {
        $page = $this->pages->findOneBySlug($slug);
        if (null === $page) {
            throw $this->createNotFoundException(sprintf('Guide "%s" introuvable.', $slug));
        }

        return $this->render('content/guide_show.html.twig', [
            'page' => $page,
        ]);
    }

    #[Route('/zone-intervention', name: 'content_communes_index', methods: ['GET'])]
    public function communes(): Response
    {
        $allZones = $this->zoneCommunes->findAllForMap();

        // Grouper par département pour l'affichage
        $byDept = [];
        foreach ($allZones as $z) {
            $byDept[$z->departement][] = $z;
        }
        ksort($byDept);

        return $this->render('content/communes_index.html.twig', [
            'communes' => $this->communes->findAllOrdered(),
            'zone_communes' => $byDept,
            'zone_total' => count($allZones),
        ]);
    }

    #[Route('/diagnostic-immobilier/{slug}', name: 'content_commune_show', methods: ['GET'])]
    public function commune(string $slug): Response
    {
        $commune = $this->communes->findOneBySlug($slug);
        if (null === $commune) {
            throw $this->createNotFoundException(sprintf('Commune "%s" introuvable.', $slug));
        }

        return $this->render('content/commune_show.html.twig', [
            'commune' => $commune,
        ]);
    }
}
